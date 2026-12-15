from datetime import datetime, timedelta, timezone
from enum import Enum
import os, re
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, String, Float, Integer, DateTime, ForeignKey, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker, Session

load_dotenv()
SECRET = os.getenv('JWT_SECRET', 'demo-only-change-this-secret-before-deployment')
ALGORITHM = 'HS256'
DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./socioledger_demo.db')
engine = create_engine(DATABASE_URL, connect_args={'check_same_thread': False} if DATABASE_URL.startswith('sqlite') else {})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
pwd = CryptContext(schemes=['bcrypt'], deprecated='auto')
oauth2 = OAuth2PasswordBearer(tokenUrl='/api/auth/login')
app = FastAPI(title='SocioLedger Concept Demo API', version='0.1.0')
app.add_middleware(CORSMiddleware, allow_origins=['*'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])

class Base(DeclarativeBase): pass
class User(Base):
    __tablename__='users'
    id: Mapped[int]=mapped_column(primary_key=True)
    name: Mapped[str]=mapped_column(String(80))
    email: Mapped[str]=mapped_column(String(120), unique=True)
    password_hash: Mapped[str]=mapped_column(String(255))
    role: Mapped[str]=mapped_column(String(20))
class Inventory(Base):
    __tablename__='inventory'
    id: Mapped[int]=mapped_column(primary_key=True)
    item_name: Mapped[str]=mapped_column(String(100))
    metal: Mapped[str]=mapped_column(String(20))
    purity: Mapped[str]=mapped_column(String(10))
    gross_weight: Mapped[float]=mapped_column(Float)
    stone_weight: Mapped[float]=mapped_column(Float, default=0)
    reserved_weight: Mapped[float]=mapped_column(Float, default=0)
    branch: Mapped[str]=mapped_column(String(80), default='Surat Main')
class Order(Base):
    __tablename__='orders'
    id: Mapped[int]=mapped_column(primary_key=True)
    order_code: Mapped[str]=mapped_column(String(20), unique=True)
    customer_id: Mapped[int]=mapped_column(ForeignKey('users.id'))
    customer_name: Mapped[str]=mapped_column(String(80))
    item_name: Mapped[str]=mapped_column(String(100))
    purity: Mapped[str]=mapped_column(String(10))
    status: Mapped[str]=mapped_column(String(30))
    stage: Mapped[str]=mapped_column(String(80))
    due_date: Mapped[str]=mapped_column(String(20))
    amount: Mapped[float]=mapped_column(Float)
    paid: Mapped[float]=mapped_column(Float, default=0)
class ChangeRequest(Base):
    __tablename__='change_requests'
    id: Mapped[int]=mapped_column(primary_key=True)
    order_id: Mapped[int]=mapped_column(ForeignKey('orders.id'))
    customer_id: Mapped[int]=mapped_column(ForeignKey('users.id'))
    request_text: Mapped[str]=mapped_column(String(500))
    status: Mapped[str]=mapped_column(String(30), default='Pending Review')
    created_at: Mapped[datetime]=mapped_column(DateTime, default=datetime.utcnow)
    decision_note: Mapped[Optional[str]]=mapped_column(String(300), nullable=True)

Base.metadata.create_all(engine)
def db_dep():
    db=SessionLocal()
    try: yield db
    finally: db.close()
def seed():
    db=SessionLocal()
    owner=db.scalar(select(User).where(User.email=='owner@socioledger.demo'))
    if not owner:
        owner=User(name='Demo Owner',email='owner@socioledger.demo',password_hash=pwd.hash('Owner@123'),role='owner')
        db.add(owner); db.commit(); db.refresh(owner)
    c1=db.scalar(select(User).where(User.email=='riya@example.demo'))
    if not c1:
        c1=User(name='Riya Shah',email='riya@example.demo',password_hash=pwd.hash('Customer@123'),role='customer')
        db.add(c1); db.commit(); db.refresh(c1)
    c2=db.scalar(select(User).where(User.email=='karan@example.demo'))
    if not c2:
        c2=User(name='Karan Mehta',email='karan@example.demo',password_hash=pwd.hash('Customer@123'),role='customer')
        db.add(c2); db.commit(); db.refresh(c2)

    existing_inv={x.item_name for x in db.scalars(select(Inventory)).all()}
    seed_inv=[
        Inventory(item_name='Classic Gold Necklace',metal='Gold',purity='22K',gross_weight=186.40,stone_weight=12.40,reserved_weight=42.00,branch='Surat Main'),
        Inventory(item_name='Temple Bangles Pair',metal='Gold',purity='22K',gross_weight=124.80,stone_weight=0,reserved_weight=18.50,branch='Surat Main'),
        Inventory(item_name='Diamond Pendant',metal='Gold',purity='18K',gross_weight=48.60,stone_weight=8.20,reserved_weight=10.00,branch='Surat Main'),
        Inventory(item_name='Silver Payal Set',metal='Silver',purity='925',gross_weight=850.00,stone_weight=0,reserved_weight=125.00,branch='Surat Main'),
        Inventory(item_name='Bridal Kundan Choker',metal='Gold',purity='22K',gross_weight=242.50,stone_weight=34.50,reserved_weight=58.00,branch='Surat Main'),
        Inventory(item_name='24K Sovereign Gold Bar',metal='Gold',purity='24K',gross_weight=500.00,stone_weight=0,reserved_weight=100.00,branch='Surat Main'),
        Inventory(item_name='Solitaire Diamond Ring',metal='Gold',purity='18K',gross_weight=32.40,stone_weight=5.80,reserved_weight=6.20,branch='Ahmedabad Studio'),
        Inventory(item_name='Daily Wear Mangalsutra',metal='Gold',purity='22K',gross_weight=94.20,stone_weight=7.40,reserved_weight=15.00,branch='Surat Main'),
        Inventory(item_name='Platinum Couple Bands',metal='Platinum',purity='950',gross_weight=44.00,stone_weight=2.10,reserved_weight=8.00,branch='Ahmedabad Studio'),
        Inventory(item_name='Antique Silver Thali Set',metal='Silver',purity='925',gross_weight=1250.00,stone_weight=0,reserved_weight=200.00,branch='Surat Main'),
    ]
    new_inv=[i for i in seed_inv if i.item_name not in existing_inv]
    if new_inv:
        db.add_all(new_inv); db.commit()

    existing_orders={x.order_code for x in db.scalars(select(Order)).all()}
    seed_orders=[
        Order(order_code='SL-26044',customer_id=c1.id,customer_name=c1.name,item_name='22K Bridal Kundan Choker',purity='22K',status='In Production',stage='Karigar Work',due_date='2026-12-26',amount=265000,paid=150000),
        Order(order_code='SL-26043',customer_id=c2.id,customer_name=c2.name,item_name='950 Platinum Couple Bands',purity='950',status='In Production',stage='Order Confirmed',due_date='2026-12-28',amount=138000,paid=50000),
        Order(order_code='SL-26041',customer_id=c1.id,customer_name=c1.name,item_name='22K Custom Necklace',purity='22K',status='In Production',stage='Stone Setting',due_date='2026-12-22',amount=185000,paid=100000),
        Order(order_code='SL-26038',customer_id=c2.id,customer_name=c2.name,item_name='18K Diamond Ring',purity='18K',status='Quality Check',stage='Final QC',due_date='2026-12-18',amount=92000,paid=92000),
        Order(order_code='SL-26035',customer_id=c1.id,customer_name=c1.name,item_name='22K Temple Earrings',purity='22K',status='Ready for Delivery',stage='Packing',due_date='2026-12-16',amount=78000,paid=50000),
        Order(order_code='SL-26033',customer_id=c1.id,customer_name=c1.name,item_name='18K Solitaire Pendant',purity='18K',status='Delayed',stage='Stone Setting',due_date='2026-12-11',amount=124000,paid=60000),
        Order(order_code='SL-26031',customer_id=c2.id,customer_name=c2.name,item_name='925 Silver Pooja Thali',purity='925',status='Ready for Delivery',stage='Packing',due_date='2026-12-17',amount=64000,paid=64000),
        Order(order_code='SL-26029',customer_id=c2.id,customer_name=c2.name,item_name='22K Gold Chain',purity='22K',status='Delayed',stage='Karigar Work',due_date='2026-12-12',amount=112000,paid=40000),
        Order(order_code='SL-26025',customer_id=c1.id,customer_name=c1.name,item_name='22K Daily Mangalsutra',purity='22K',status='Delivered',stage='Packing',due_date='2026-12-08',amount=98000,paid=98000),
        Order(order_code='SL-26022',customer_id=c2.id,customer_name=c2.name,item_name='24K Gold Coin 20g',purity='24K',status='Delivered',stage='Packing',due_date='2026-12-05',amount=156000,paid=156000),
    ]
    new_orders=[o for o in seed_orders if o.order_code not in existing_orders]
    if new_orders:
        db.add_all(new_orders); db.commit()

    existing_reqs={(r.order_id,r.request_text) for r in db.scalars(select(ChangeRequest)).all()}
    o_map={o.order_code:o for o in db.scalars(select(Order)).all()}
    seed_reqs=[]
    candidates=[
        ('SL-26041',c1.id,'Requesting rose gold polish on clasp instead of matte yellow gold.','Pending Review',None),
        ('SL-26029',c2.id,'Please prioritize delivery before 18 Dec for a family wedding.','Pending Review',None),
        ('SL-26035',c1.id,'Upgrade screw-back lock to Bombay push-back lock.','Approved','Approved — no extra gold weight required'),
        ('SL-26038',c2.id,'Reduce ring size from 16 to 14 after QC.','Rejected','Diamond setting finalized in QC; resizing post-delivery'),
    ]
    for code,cid,txt,st,note in candidates:
        if code in o_map and (o_map[code].id,txt) not in existing_reqs:
            seed_reqs.append(ChangeRequest(order_id=o_map[code].id,customer_id=cid,request_text=txt,status=st,decision_note=note))
    if seed_reqs:
        db.add_all(seed_reqs); db.commit()
    db.close()
seed()

class LoginIn(BaseModel): email:str; password:str
class RequestIn(BaseModel): order_code:str; request_text:str=Field(min_length=8,max_length=500)
class DecisionIn(BaseModel): decision:str; note:str=Field(default='',max_length=300)
class AskIn(BaseModel): question:str=Field(min_length=2,max_length=500)

def current_user(token:str=Depends(oauth2),db:Session=Depends(db_dep)):
    try: payload=jwt.decode(token,SECRET,algorithms=[ALGORITHM]); uid=int(payload['sub'])
    except (JWTError,ValueError,KeyError): raise HTTPException(401,'Invalid or expired session')
    user=db.get(User,uid)
    if not user: raise HTTPException(401,'User not found')
    return user
def owner_only(user:User=Depends(current_user)):
    if user.role!='owner': raise HTTPException(403,'Owner access required')
    return user
def issue_token(user:User):
    return jwt.encode({'sub':str(user.id),'exp':datetime.now(timezone.utc)+timedelta(hours=8),'role':user.role},SECRET,algorithm=ALGORITHM)
def order_json(o): return {'id':o.id,'order_code':o.order_code,'customer_name':o.customer_name,'item_name':o.item_name,'purity':o.purity,'status':o.status,'stage':o.stage,'due_date':o.due_date,'amount':o.amount,'paid':o.paid,'outstanding':round(o.amount-o.paid,2)}

@app.get('/api/health')
def health(): return {'status':'ok','ai_configured':bool(os.getenv('OPENAI_API_KEY')),'mode':'real-ai-ready' if os.getenv('OPENAI_API_KEY') else 'rules-demo-no-key'}
@app.post('/api/auth/login')
def login(data:LoginIn,db:Session=Depends(db_dep)):
    user=db.scalar(select(User).where(User.email==data.email))
    if not user or not pwd.verify(data.password,user.password_hash): raise HTTPException(401,'Incorrect email or password')
    return {'access_token':issue_token(user),'token_type':'bearer','user':{'id':user.id,'name':user.name,'email':user.email,'role':user.role}}
@app.get('/api/me')
def me(user:User=Depends(current_user)): return {'id':user.id,'name':user.name,'email':user.email,'role':user.role}
@app.get('/api/dashboard')
def dashboard(user:User=Depends(owner_only),db:Session=Depends(db_dep)):
    orders=db.scalars(select(Order)).all(); inv=db.scalars(select(Inventory)).all()
    overdue=[order_json(o) for o in orders if o.due_date<'2026-12-15' and o.status not in ['Delivered','Cancelled']]
    outstanding=sum(o.amount-o.paid for o in orders)
    return {'stats':{'inventory_items':len(inv),'active_orders':sum(o.status not in ['Delivered','Cancelled'] for o in orders),'outstanding':outstanding,'overdue_orders':len(overdue)},'inventory':[{'id':i.id,'item_name':i.item_name,'metal':i.metal,'purity':i.purity,'gross_weight':i.gross_weight,'stone_weight':i.stone_weight,'reserved_weight':i.reserved_weight,'available_net_weight':round(i.gross_weight-i.stone_weight-i.reserved_weight,2),'branch':i.branch} for i in inv],'orders':[order_json(o) for o in orders],'alerts':overdue}
@app.get('/api/orders')
def orders(user:User=Depends(current_user),db:Session=Depends(db_dep)):
    q=select(Order) if user.role=='owner' else select(Order).where(Order.customer_id==user.id)
    return [order_json(o) for o in db.scalars(q.order_by(Order.id.desc())).all()]
@app.get('/api/requests')
def requests(user:User=Depends(current_user),db:Session=Depends(db_dep)):
    q=select(ChangeRequest) if user.role=='owner' else select(ChangeRequest).where(ChangeRequest.customer_id==user.id)
    rows=db.scalars(q.order_by(ChangeRequest.id.desc())).all()
    return [{'id':r.id,'order_id':r.order_id,'order_code':db.get(Order,r.order_id).order_code,'request_text':r.request_text,'status':r.status,'decision_note':r.decision_note} for r in rows]
@app.post('/api/requests')
def create_request(data:RequestIn,user:User=Depends(current_user),db:Session=Depends(db_dep)):
    order=db.scalar(select(Order).where(Order.order_code==data.order_code))
    if not order: raise HTTPException(404,'Order not found')
    if user.role!='owner' and order.customer_id!=user.id: raise HTTPException(403,'You can only request changes to your own order')
    r=ChangeRequest(order_id=order.id,customer_id=order.customer_id,request_text=data.request_text)
    db.add(r); db.commit(); db.refresh(r)
    return {'id':r.id,'status':r.status,'message':'Request submitted for owner review.'}
@app.patch('/api/requests/{request_id}')
def decide_request(request_id:int,data:DecisionIn,user:User=Depends(owner_only),db:Session=Depends(db_dep)):
    if data.decision not in ['Approved','Rejected']: raise HTTPException(422,'Decision must be Approved or Rejected')
    r=db.get(ChangeRequest,request_id)
    if not r: raise HTTPException(404,'Request not found')
    if r.status!='Pending Review': raise HTTPException(409,'This request has already been reviewed')
    r.status=data.decision; r.decision_note=data.note or None; db.commit()
    return {'id':r.id,'status':r.status,'message':f'Request {r.status.lower()}.'}

def local_intent(question:str):
    q=question.lower()
    if any(x in q for x in ['stock','inventory','maal','gold','sona','silver','platinum','24k','22k','18k','925','950','chandi']): return 'stock'
    if any(x in q for x in ['payment','outstanding','udhar','baaki','balance','paid','kitna dena']): return 'payments'
    if any(x in q for x in ['pending order','orders','order','delivery','karigar','status','overdue','delayed','progress','sl-']): return 'orders'
    return 'help'
@app.post('/api/assistant/ask')
def ask(data:AskIn,user:User=Depends(current_user),db:Session=Depends(db_dep)):
    question=data.question.strip(); intent=local_intent(question)
    # The LLM may classify/explain a request, but business data is always fetched by authorized backend queries.
    if user.role=='customer':
        own_orders=db.scalars(select(Order).where(Order.customer_id==user.id)).all()
        if intent=='orders': facts={'orders':[order_json(o) for o in own_orders]}
        elif intent=='payments': facts={'outstanding_total':sum(o.amount-o.paid for o in own_orders),'orders':[{'order_code':o.order_code,'item_name':o.item_name,'outstanding':o.amount-o.paid,'due_date':o.due_date} for o in own_orders]}
        else: facts={'message':'Customer accounts cannot access business-wide inventory or owner financial summaries.'}
    else:
        all_orders=db.scalars(select(Order)).all(); inventory=db.scalars(select(Inventory)).all()
        if intent=='stock': facts={'inventory':[{'item':i.item_name,'metal':i.metal,'purity':i.purity,'gross_g':i.gross_weight,'stone_g':i.stone_weight,'reserved_g':i.reserved_weight,'available_net_g':round(i.gross_weight-i.stone_weight-i.reserved_weight,2)} for i in inventory]}
        elif intent=='orders': facts={'orders':[order_json(o) for o in all_orders]}
        elif intent=='payments': facts={'outstanding_total':sum(o.amount-o.paid for o in all_orders),'orders':[{'order_code':o.order_code,'customer':o.customer_name,'outstanding':o.amount-o.paid,'due_date':o.due_date} for o in all_orders if o.amount>o.paid]}
        else: facts={'supported_topics':['stock','orders','payments'],'hint':'Ask about 22K stock, pending orders, overdue deliveries or outstanding payments.'}
    answer=None; ai_used=False
    if os.getenv('OPENAI_API_KEY'):
        try:
            from openai import OpenAI
            client=OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
            completion=client.chat.completions.create(model=os.getenv('OPENAI_MODEL','gpt-4o-mini'),temperature=0.1,
              messages=[{'role':'system','content':'You are a concise multilingual jewellery ERP assistant. Explain only the supplied JSON facts. Never invent numbers. If facts do not answer the question, say so. Keep financial figures clearly labelled as demo values. Reply in the language of the user.'},{'role':'user','content':f'Question: {question}\nAuthorized backend facts: {facts}'}])
            answer=completion.choices[0].message.content; ai_used=True
        except Exception:
            answer=None
    if not answer:
        ql=question.lower()
        if intent=='stock' and user.role=='owner':
            rows=facts.get('inventory',[])
            purity_match=[x for x in rows if x['purity'].lower() in ql]
            metal_match=[x for x in rows if x['metal'].lower() in ql]
            use=purity_match or metal_match or rows
            answer='Demo stock summary: '+ '; '.join(f"{x['item']} ({x['purity']} {x['metal']}): {x['available_net_g']} g net" for x in use)+'. (Prototype net = gross − stone − reserved.)'
        elif intent=='stock' and user.role=='customer':
            answer='For privacy, customer accounts cannot access business-wide stock or vault inventory. Ask about your own order status or pending payments!'
        elif intent=='orders':
            rows=facts.get('orders',[])
            code_match=[x for x in rows if x['order_code'].lower() in ql]
            if code_match:
                o=code_match[0]
                answer=f"Order {o['order_code']} ({o['item_name']}) is currently '{o['status']}' at stage '{o['stage']}', due {o['due_date']}. Demo outstanding: ₹{int(o['outstanding']):,}."
            elif 'overdue' in ql or 'delay' in ql:
                delayed=[x for x in rows if x['status']=='Delayed']
                answer=('Delayed demo orders: '+'; '.join(f"{x['order_code']} ({x['customer_name']} · {x['item_name']}, due {x['due_date']})" for x in delayed)) if delayed else 'No delayed orders found.'
            else:
                active=[x for x in rows if x['status']!='Delivered']
                answer=f"Found {len(rows)} demo order(s) ({len(active)} active): "+'; '.join(f"{x['order_code']} [{x['status']} · {x['stage']}]" for x in rows[:5])+('.' if len(rows)<=5 else ' and more in Orders.')
        elif intent=='payments':
            total=facts.get('outstanding_total',0)
            due_rows=[x for x in facts.get('orders',[]) if x.get('outstanding',0)>0]
            if due_rows:
                answer=f"Total demo outstanding is ₹{int(total):,} across {len(due_rows)} order(s): "+'; '.join(f"{x['order_code']} (₹{int(x['outstanding']):,}, due {x['due_date']})" for x in due_rows[:5])+'.'
            else:
                answer='All demo orders in your scope are fully paid (₹0 outstanding).'
        else:
            answer='I can help with stock, orders and payment questions. Try picking a question from the Quick Questions dropdown below!'
    return {'answer':answer,'intent':intent,'ai_used':ai_used,'data':facts,'disclaimer':'Prototype data only. Not connected to SocioLedger production systems.'}
