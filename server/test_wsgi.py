"""Exercise production Passenger mounting, cookies, price persistence and guards."""
import importlib,io,json,os,tempfile,unittest
from pathlib import Path
class WSGITests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();os.environ['MB_DB']=str(Path(self.tmp.name)/'offers.sqlite3');os.environ['MB_ORIGIN']='https://mario-bud.com.pl'
  from server import app
  self.app=importlib.reload(app)
  from server import wsgi
  self.wsgi=importlib.reload(wsgi)
  salt='11'*16
  with self.app.connect() as c:c.execute('INSERT INTO admins VALUES (?,?,?)',('mario.orwat@gmail.com',salt,self.app.password_hash('test-password-1234',salt)))
 def tearDown(self):
  self.tmp.cleanup();os.environ.pop('MB_DB',None);os.environ.pop('MB_ORIGIN',None)
 def call(self,path,method='GET',data=None,headers=None,mount='/api'):
  body=json.dumps(data).encode() if data is not None else b''
  env={'REQUEST_METHOD':method,'SCRIPT_NAME':mount,'PATH_INFO':path,'REMOTE_ADDR':'127.0.0.1','wsgi.input':io.BytesIO(body),'CONTENT_TYPE':'application/json','CONTENT_LENGTH':str(len(body))}
  env.update(headers or {});out={}
  def start(status,headers):out.update(status=int(status.split()[0]),headers=dict(headers))
  out['body']=json.loads(b''.join(self.wsgi.application(env,start)));return out
 def test_mounted_auth_save_and_restart(self):
  out=self.call('/offers');self.assertEqual(out['status'],200);self.assertEqual(len(out['body']['offers']),29)
  self.assertEqual(self.call('/session')['status'],401)
  auth=self.call('/login','POST',{'email':'mario.orwat@gmail.com','password':'test-password-1234','remember':True},{'HTTP_ORIGIN':self.app.ORIGIN})
  self.assertEqual(auth['status'],200);cookie=auth['headers']['Set-Cookie'];self.assertIn('Secure',cookie);self.assertIn('HttpOnly',cookie);self.assertIn('Max-Age=7776000',cookie)
  headers={'HTTP_ORIGIN':self.app.ORIGIN,'HTTP_COOKIE':cookie.split(';')[0],'HTTP_X_CSRF_TOKEN':auth['body']['csrf']}
  offer=next(o for o in out['body']['offers'] if o['id']=='a1')
  changed=self.call('/offers/a1','PATCH',{'price':750000,'status':'reserved','version':offer['version']},headers)
  self.assertEqual(changed['status'],200);self.assertEqual(len(changed['body']['offer']['history']),1)
  self.app.initialize();self.assertEqual(next(o for o in self.call('/offers')['body']['offers'] if o['id']=='a1')['status'],'reserved')
  self.assertEqual(self.call('/logout','POST',{},headers)['status'],200);self.assertEqual(self.call('/session',headers=headers)['status'],401)
 def test_mosina_price_and_availability_are_independent_and_persist(self):
  auth=self.call('/login','POST',{'email':'mario.orwat@gmail.com','password':'test-password-1234'},{'HTTP_ORIGIN':self.app.ORIGIN})
  headers={'HTTP_ORIGIN':self.app.ORIGIN,'HTTP_COOKIE':auth['headers']['Set-Cookie'].split(';')[0],'HTTP_X_CSRF_TOKEN':auth['body']['csrf']}
  initial={offer['id']:offer for offer in self.call('/offers')['body']['offers']}
  self.assertEqual({key for key in initial if key.startswith('mosina-')},{'mosina-a1','mosina-a2','mosina-b1'})
  self.assertEqual(initial['mosina-a1']['price'],749000)
  self.assertEqual(initial['mosina-b1']['status'],'pending')
  self.assertEqual(initial['mosina-b1']['price'],749000)
  self.assertEqual(initial['mosina-a2']['price'],649000)
  status_only=self.call('/offers/mosina-a2','PATCH',{'price':649000,'status':'reserved','version':1},headers)
  self.assertEqual(status_only['status'],200)
  self.assertEqual(status_only['body']['offer']['history'],[])
  changed=self.call('/offers/mosina-a2','PATCH',{'price':760000,'status':'available','version':2},headers)
  self.assertEqual(changed['status'],200)
  self.assertEqual(changed['body']['offer']['history'][-1]['oldPrice'],649000)
  self.app.initialize()
  current={offer['id']:offer for offer in self.call('/offers')['body']['offers']}
  self.assertEqual(current['mosina-a2'],changed['body']['offer'])
  self.assertEqual(current['mosina-b1'],initial['mosina-b1'])
  self.assertEqual(current['a2'],initial['a2'])
  self.assertEqual(self.call('/offers/a2','PATCH',{'price':None,'status':'pending','version':1},headers)['status'],400)
 def test_descriptive_metadata_preserves_live_commercial_data(self):
  current=next(o for o in self.app.offers() if o['id']=='a1')
  current.update(name='Lokal A1',plot=350,price=812345,status='reserved',version=7,history=[{'at':'2026-10-01','oldPrice':749000,'price':812345}])
  with self.app.connect() as c:c.execute('UPDATE offers SET data=? WHERE id=?',(json.dumps(current),'a1'))
  self.app.initialize();updated=next(o for o in self.app.offers() if o['id']=='a1')
  self.assertEqual(updated['name'],'Lokal A1');self.assertEqual(updated['plot'],356);self.assertEqual(updated['parcel'],'55/2');self.assertEqual(updated['buildingPlot'],712)
  for key in ('price','status','history'):self.assertEqual(updated[key],current[key])
  self.assertEqual(updated['version'],8)
  self.app.initialize();self.assertEqual(next(o for o in self.app.offers() if o['id']=='a1'),updated)
 def test_kamionki_two_independent_units_and_preserved_left_price(self):
  left=next(o for o in self.app.offers() if o['id']=='kamionki')
  left.update(plot=320,name='Lokal lewy',price=715000,status='reserved',version=9,history=[{'at':'2026-10-27','oldPrice':699000,'price':715000}])
  with self.app.connect() as c:c.execute('UPDATE offers SET data=? WHERE id=?',(json.dumps(left),'kamionki'))
  self.app.initialize();rows={o['id']:o for o in self.app.offers()}
  self.assertEqual(rows['kamionki']['plot'],350);self.assertEqual(rows['kamionki']['name'],'Lokal lewy');self.assertEqual(rows['kamionki']['parcel'],'490/11')
  for key in ('price','status','history'):self.assertEqual(rows['kamionki'][key],left[key])
  right=rows['kamionki-prawy'];self.assertEqual(right['price'],749000);self.assertEqual(right['plot'],580);self.assertEqual(right['area'],rows['kamionki']['area']);self.assertEqual(right['history'],[])
  self.app.initialize();self.assertEqual(self.app.offers(),list(rows.values()))
 def test_mosina_a2_initial_price_only_fills_untouched_offer(self):
  with self.app.connect() as c:
   row=c.execute("SELECT data FROM offers WHERE id='mosina-a2'").fetchone()
   offer=json.loads(row['data'])
   offer['price']=None
   c.execute("UPDATE offers SET data=? WHERE id='mosina-a2'",(json.dumps(offer),))
  self.app.initialize()
  current=next(o for o in self.app.offers() if o['id']=='mosina-a2')
  self.assertEqual((current['price'],current['status'],current['version'],current['history']),
                   (649000,'pending',2,[]))
  with self.app.connect() as c:
   current.update(price=None,version=3)
   c.execute("UPDATE offers SET data=? WHERE id='mosina-a2'",(json.dumps(current),))
  self.app.initialize()
  self.assertEqual(next(o for o in self.app.offers() if o['id']=='mosina-a2'),current)
 def test_sierniki_four_units_preserve_existing_offer(self):
  with self.app.connect() as c:
   c.execute("DELETE FROM offers WHERE id LIKE 'sierniki-%'")
   old=next(o for o in self.app.offers() if o['id']=='sierniki')
   old.update(name='Oferta Sierniki',price=610000,status='reserved',version=4,
              history=[{'at':'2026-11-20','oldPrice':599000,'price':610000}])
   c.execute('UPDATE offers SET data=? WHERE id=?',(json.dumps(old),'sierniki'))
  self.app.initialize()
  rows={o['id']:o for o in self.app.offers() if o['investment']=='Sierniki'}
  self.assertEqual({key:o['price'] for key,o in rows.items()},
                   {'sierniki':610000,'sierniki-lewy-1':649000,'sierniki-lewy-2':649000,'sierniki-prawy-2':599000})
  self.assertEqual(rows['sierniki']['name'],'Budynek prawy · lokal 1')
  for key in ('price','status','history'):
   self.assertEqual(rows['sierniki'][key],old[key])
  self.app.initialize()
  self.assertEqual(rows,{o['id']:o for o in self.app.offers() if o['investment']=='Sierniki'})
 def test_contact_submits_to_fixed_recipient_and_reports_failures(self):
  from email import policy
  from email.parser import BytesParser
  from subprocess import CalledProcessError
  from unittest.mock import patch
  payload={'name':'Test','email':'visitor@example.com','phone':'','message':'Pytanie o ofertę',
           'source':'/szreniawa/lokal-7-79-2.html','unit':'szreniawa-7-79-2','website':'',
           'to':'other@example.com'}
  headers={'HTTP_ORIGIN':self.app.ORIGIN}
  with patch('server.mail.subprocess.run') as delivery:
   self.assertEqual(self.call('/contact','POST',payload,{'HTTP_ORIGIN':'https://example.com'})['status'],403)
   self.assertEqual(self.call('/contact','POST',{**payload,'website':'robot'},headers)['status'],400)
   self.assertEqual(self.call('/contact','POST',{**payload,'email':'invalid@example.com\r\nBcc: other@example.com'},headers)['status'],422)
   delivery.assert_not_called()
   result=self.call('/contact','POST',payload,headers)
   self.assertEqual((result['status'],result['body']),(200,{'ok':True}))
   message=BytesParser(policy=policy.default).parsebytes(delivery.call_args.kwargs['input'])
   self.assertEqual(message['To'],'mario.orwat@gmail.com')
   self.assertEqual(message['Reply-To'],'visitor@example.com')
   self.assertIn('Lokal: Szreniawa — Działka 7/79 · lokal 2',message.get_content())
   self.assertIsNone(message['Bcc'])
   delivery.side_effect=CalledProcessError(1,'sendmail')
   self.assertEqual(self.call('/contact','POST',payload,headers)['status'],503)
   delivery.side_effect=None
   for _ in range(3):self.assertEqual(self.call('/contact','POST',payload,headers)['status'],200)
   self.assertEqual(self.call('/contact','POST',payload,headers)['status'],429)
   self.assertEqual(delivery.call_count,5)
 def test_origin_csrf_and_path_guards(self):
  self.assertEqual(self.call('/login','POST',{}, {'HTTP_ORIGIN':'https://evil.example'})['status'],403)
  self.assertEqual(self.call('/offers/a1','PATCH',{}, {'HTTP_ORIGIN':self.app.ORIGIN})['status'],401)
  self.assertEqual(self.call('/offers','DELETE')['status'],405)
  self.assertEqual(self.call('/server/data/offers.sqlite3',mount='')['status'],404)
 def test_invitation_single_use_and_scoped_session_revocation(self):
  from unittest.mock import patch
  email='antoni@brand-designer.pl';token=self.app.create_setup(email)
  with self.app.connect() as c:
   self.assertNotIn(token,str(c.execute('SELECT * FROM password_setups').fetchall()))
  headers={'HTTP_ORIGIN':self.app.ORIGIN}
  self.assertEqual(self.call('/setup-password/check','POST',{'token':token},headers)['status'],200)
  self.assertEqual(self.call('/setup-password/check','POST',{'token':token},headers)['status'],200)
  self.assertEqual(self.call('/login','POST',{'email':email,'password':''},headers)['status'],401)
  payload={'token':token,'password':'new-antoni-password-123','confirmation':'different-password-123'}
  self.assertEqual(self.call('/setup-password','POST',payload,headers)['status'],400)
  payload['confirmation']=payload['password']
  self.assertEqual(self.call('/setup-password','POST',payload,{'HTTP_ORIGIN':'https://evil.example'})['status'],403)
  with patch('server.mail.send_confirmation') as notify:
   self.assertEqual(self.call('/setup-password','POST',payload,headers)['status'],200)
   self.assertEqual(self.call('/setup-password','POST',payload,headers)['status'],410)
   notify.assert_called_once_with(email)
  login=self.call('/login','POST',{'email':email,'password':payload['password']},headers)
  self.assertEqual(login['status'],200);self.assertEqual(login['body']['user']['email'],email)
  old_cookie={'HTTP_COOKIE':login['headers']['Set-Cookie'].split(';')[0]}
  owner=self.call('/login','POST',{'email':'mario.orwat@gmail.com','password':'test-password-1234'},headers)
  owner_cookie={'HTTP_COOKIE':owner['headers']['Set-Cookie'].split(';')[0]}
  token2=self.app.create_setup(email)
  payload.update(token=token2,password='replacement-password-123',confirmation='replacement-password-123')
  with patch('server.mail.send_confirmation'):
   self.assertEqual(self.call('/setup-password','POST',payload,headers)['status'],200)
  self.assertEqual(self.call('/session',headers=old_cookie)['status'],401)
  self.assertEqual(self.call('/session',headers=owner_cookie)['status'],200)
 def test_expired_reissued_and_invalid_links(self):
  token=self.app.create_setup('antoni@brand-designer.pl');new=self.app.create_setup('antoni@brand-designer.pl');headers={'HTTP_ORIGIN':self.app.ORIGIN}
  for value in [token,'invalid',None,[],{}]:
   self.assertEqual(self.call('/setup-password/check','POST',{'token':value},headers)['status'],410)
  with self.app.connect() as c:c.execute('UPDATE password_setups SET expires=0 WHERE token_hash=?',(self.app.setup_digest(new),))
  self.assertEqual(self.call('/setup-password/check','POST',{'token':new},headers)['status'],410)
  self.assertEqual(self.call('/setup-password','POST',{'token':new,'password':'short','confirmation':'short'},headers)['status'],410)
 def test_legacy_sessions_migration_preserves_data(self):
  with self.app.connect() as c:
   c.execute('DROP TABLE sessions');c.execute('CREATE TABLE sessions(token TEXT PRIMARY KEY,csrf TEXT NOT NULL,expires INTEGER NOT NULL)')
   c.execute('INSERT INTO sessions VALUES (?,?,?)',('legacy','csrf',9999999999))
  self.app.initialize()
  with self.app.connect() as c:
   row=c.execute('SELECT * FROM sessions WHERE token=?',('legacy',)).fetchone()
   self.assertEqual(row['csrf'],'csrf');self.assertEqual(row['email'],'mario.orwat@gmail.com')
 def test_branded_mail_is_multipart_and_does_not_send_during_test(self):
  from unittest.mock import patch
  from email import message_from_bytes
  from server import mail
  with patch('server.mail.subprocess.run') as transport:
   mail.deliver('antoni@brand-designer.pl','https://mario-bud.com.pl/panel/ustaw-haslo.html#token=test')
  message=message_from_bytes(transport.call_args.kwargs['input'])
  self.assertEqual(message['To'],'antoni@brand-designer.pl')
  parts=list(message.walk());self.assertTrue(any(p.get_content_type()=='text/plain' for p in parts));self.assertTrue(any(p.get_content_type()=='text/html' for p in parts));self.assertTrue(any(p.get_content_type()=='image/png' for p in parts))
  html=next(p for p in parts if p.get_content_type()=='text/html').get_payload(decode=True).decode()
  self.assertIn('#c83732',html);self.assertIn('cid:mario-logo',html);self.assertIn('24 godziny',html)
if __name__=='__main__':unittest.main()
