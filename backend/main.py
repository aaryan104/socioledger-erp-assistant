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
    old_requirement: Mapped[Optional[str]]=mapped_column(String(300), nullable=True)
    new_requirement: Mapped[Optional[str]]=mapped_column(String(500), nullable=True)
    request_text: Mapped[str]=mapped_column(String(500))
    status: Mapped[str]=mapped_column(String(30), default='Pending Review')
    created_at: Mapped[datetime]=mapped_column(DateTime, default=datetime.utcnow)
    decision_note: Mapped[Optional[str]]=mapped_column(String(300), nullable=True)

Base.metadata.create_all(engine)
with engine.begin() as _conn:
    _cols={r[1] for r in _conn.exec_driver_sql("PRAGMA table_info(change_requests)").fetchall()}
    if 'old_requirement' not in _cols:
        _conn.exec_driver_sql("ALTER TABLE change_requests ADD COLUMN old_requirement VARCHAR(300)")
    if 'new_requirement' not in _cols:
        _conn.exec_driver_sql("ALTER TABLE change_requests ADD COLUMN new_requirement VARCHAR(500)")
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
    c3=db.scalar(select(User).where(User.email=='ananya@example.demo'))
    if not c3:
        c3=User(name='Ananya Patel',email='ananya@example.demo',password_hash=pwd.hash('Customer@123'),role='customer')
        db.add(c3); db.commit(); db.refresh(c3)
    c4=db.scalar(select(User).where(User.email=='vikram@example.demo'))
    if not c4:
        c4=User(name='Vikram Desai',email='vikram@example.demo',password_hash=pwd.hash('Customer@123'),role='customer')
        db.add(c4); db.commit(); db.refresh(c4)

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
        Inventory(item_name='Emerald Polki Rani Haar',metal='Gold',purity='22K',gross_weight=312.80,stone_weight=46.20,reserved_weight=85.00,branch='Mumbai Flagship'),
        Inventory(item_name='Rose Gold Tennis Bracelet',metal='Gold',purity='18K',gross_weight=28.50,stone_weight=4.10,reserved_weight=4.00,branch='Mumbai Flagship'),
        Inventory(item_name='Antique Kadas Pair',metal='Gold',purity='22K',gross_weight=148.00,stone_weight=0,reserved_weight=30.00,branch='Ahmedabad Studio'),
        Inventory(item_name='24K Laxmi Ganesh Coin Set',metal='Gold',purity='24K',gross_weight=250.00,stone_weight=0,reserved_weight=40.00,branch='Surat Main'),
        Inventory(item_name='Sterling Silver Dinner Set',metal='Silver',purity='925',gross_weight=1680.00,stone_weight=0,reserved_weight=320.00,branch='Mumbai Flagship'),
        Inventory(item_name='Platinum Solitaire Studs',metal='Platinum',purity='950',gross_weight=18.60,stone_weight=3.20,reserved_weight=2.40,branch='Ahmedabad Studio'),
    ]
    new_inv=[i for i in seed_inv if i.item_name not in existing_inv]
    if new_inv:
        db.add_all(new_inv); db.commit()

    existing_orders={x.order_code for x in db.scalars(select(Order)).all()}
    seed_orders=[
        Order(order_code='SL-26047',customer_id=c3.id,customer_name=c3.name,item_name='22K Emerald Polki Rani Haar',purity='22K',status='In Production',stage='Karigar Work',due_date='2026-12-29',amount=345000,paid=180000),
        Order(order_code='SL-26046',customer_id=c4.id,customer_name=c4.name,item_name='18K Rose Gold Tennis Bracelet',purity='18K',status='In Production',stage='Stone Setting',due_date='2026-12-27',amount=162000,paid=90000),
        Order(order_code='SL-26045',customer_id=c1.id,customer_name=c1.name,item_name='22K Antique Kadas Pair',purity='22K',status='Quality Check',stage='Final QC',due_date='2026-12-20',amount=210000,paid=160000),
        Order(order_code='SL-26044',customer_id=c1.id,customer_name=c1.name,item_name='22K Bridal Kundan Choker',purity='22K',status='In Production',stage='Karigar Work',due_date='2026-12-26',amount=265000,paid=150000),
        Order(order_code='SL-26043',customer_id=c2.id,customer_name=c2.name,item_name='950 Platinum Couple Bands',purity='950',status='In Production',stage='Order Confirmed',due_date='2026-12-28',amount=138000,paid=50000),
        Order(order_code='SL-26041',customer_id=c1.id,customer_name=c1.name,item_name='22K Custom Necklace',purity='22K',status='In Production',stage='Stone Setting',due_date='2026-12-22',amount=185000,paid=100000),
        Order(order_code='SL-26038',customer_id=c2.id,customer_name=c2.name,item_name='18K Diamond Ring',purity='18K',status='Quality Check',stage='Final QC',due_date='2026-12-18',amount=92000,paid=92000),
        Order(order_code='SL-26036',customer_id=c3.id,customer_name=c3.name,item_name='950 Platinum Solitaire Studs',purity='950',status='Ready for Delivery',stage='Packing',due_date='2026-12-18',amount=88000,paid=88000),
        Order(order_code='SL-26035',customer_id=c1.id,customer_name=c1.name,item_name='22K Temple Earrings',purity='22K',status='Ready for Delivery',stage='Packing',due_date='2026-12-16',amount=78000,paid=50000),
        Order(order_code='SL-26033',customer_id=c1.id,customer_name=c1.name,item_name='18K Solitaire Pendant',purity='18K',status='Delayed',stage='Stone Setting',due_date='2026-12-11',amount=124000,paid=60000),
        Order(order_code='SL-26031',customer_id=c2.id,customer_name=c2.name,item_name='925 Silver Pooja Thali',purity='925',status='Ready for Delivery',stage='Packing',due_date='2026-12-17',amount=64000,paid=64000),
        Order(order_code='SL-26029',customer_id=c2.id,customer_name=c2.name,item_name='22K Gold Chain',purity='22K',status='Delayed',stage='Karigar Work',due_date='2026-12-12',amount=112000,paid=40000),
        Order(order_code='SL-26028',customer_id=c4.id,customer_name=c4.name,item_name='22K Wedding Sherwani Buttons',purity='22K',status='Delayed',stage='Karigar Work',due_date='2026-12-13',amount=145000,paid=65000),
        Order(order_code='SL-26025',customer_id=c1.id,customer_name=c1.name,item_name='22K Daily Mangalsutra',purity='22K',status='Delivered',stage='Packing',due_date='2026-12-08',amount=98000,paid=98000),
        Order(order_code='SL-26022',customer_id=c2.id,customer_name=c2.name,item_name='24K Gold Coin 20g',purity='24K',status='Delivered',stage='Packing',due_date='2026-12-05',amount=156000,paid=156000),
        Order(order_code='SL-26019',customer_id=c3.id,customer_name=c3.name,item_name='925 Sterling Silver Dinner Set',purity='925',status='Delivered',stage='Packing',due_date='2026-12-03',amount=118000,paid=118000),
    ]
    new_orders=[o for o in seed_orders if o.order_code not in existing_orders]
    if new_orders:
        db.add_all(new_orders); db.commit()

    existing_reqs={r.order_id: r for r in db.scalars(select(ChangeRequest)).all()}
    o_map={o.order_code:o for o in db.scalars(select(Order)).all()}
    seed_reqs=[]
    candidates=[
        ('SL-26047',c3.id,'22K Emerald Polki Rani Haar · 18-inch Dori','Extend back dori to 20 inches with matching pearl drops','Extend back dori to 20 inches with matching pearl drops','Pending Review',None),
        ('SL-26044',c1.id,'22K Bridal Kundan Choker · Red Meenakari Enamel','Change Meenakari border colour from red to emerald green','Change Meenakari border colour from red to emerald green','Pending Review',None),
        ('SL-26041',c1.id,'22K Custom Necklace · Matte Yellow Gold Clasp','Rose gold polish on clasp instead of matte yellow gold.','Requesting rose gold polish on clasp instead of matte yellow gold.','Pending Review',None),
        ('SL-26029',c2.id,'22K Gold Chain · Standard Delivery (12 Dec)','Prioritize delivery before 18 Dec for family wedding','Please prioritize delivery before 18 Dec for a family wedding.','Pending Review',None),
        ('SL-26035',c1.id,'22K Temple Earrings · Screw-back Lock','Bombay push-back lock upgrade','Upgrade screw-back lock to Bombay push-back lock.','Approved','Approved — no extra gold weight required'),
        ('SL-26038',c2.id,'18K Diamond Ring · Ring Size 16','Reduce ring size from 16 to 14','Reduce ring size from 16 to 14 after QC.','Rejected','Diamond setting finalized in QC; resizing post-delivery'),
    ]
    for code,cid,old_req,new_req,txt,st,note in candidates:
        if code in o_map:
            oid=o_map[code].id
            if oid not in existing_reqs:
                seed_reqs.append(ChangeRequest(order_id=oid,customer_id=cid,old_requirement=old_req,new_requirement=new_req,request_text=txt,status=st,decision_note=note))
            elif not existing_reqs[oid].old_requirement:
                existing_reqs[oid].old_requirement=old_req
                existing_reqs[oid].new_requirement=new_req
    if seed_reqs:
        db.add_all(seed_reqs)
    db.commit()
    db.close()
seed()

class LoginIn(BaseModel): email:str; password:str
class RequestIn(BaseModel):
    order_code:str
    old_requirement:str=Field(default='',max_length=300)
    new_requirement:str=Field(default='',max_length=500)
    request_text:str=Field(default='',max_length=500)
class DecisionIn(BaseModel): decision:str; note:str=Field(default='',max_length=300)
class ChatTurn(BaseModel): role:str; text:str
class AskIn(BaseModel): question:str=Field(min_length=2,max_length=500); history:list[ChatTurn]=Field(default_factory=list)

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
    today_str=datetime.now().strftime('%Y-%m-%d')
    overdue=[order_json(o) for o in orders if o.due_date<today_str and o.status not in ['Delivered','Cancelled']]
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
    out=[]
    for r in rows:
        o=db.get(Order,r.order_id)
        default_old=f"{o.item_name} ({o.purity} · {o.stage})" if o else 'Original specification'
        out.append({
            'id':r.id,
            'order_id':r.order_id,
            'order_code':o.order_code if o else '',
            'customer_name':o.customer_name if o else '',
            'item_name':o.item_name if o else '',
            'purity':o.purity if o else '',
            'order_status':o.status if o else '',
            'order_stage':o.stage if o else '',
            'old_requirement':r.old_requirement or default_old,
            'new_requirement':r.new_requirement or r.request_text,
            'request_text':r.request_text,
            'status':r.status,
            'decision_note':r.decision_note,
        })
    return out
@app.post('/api/requests')
def create_request(data:RequestIn,user:User=Depends(current_user),db:Session=Depends(db_dep)):
    order=db.scalar(select(Order).where(Order.order_code==data.order_code))
    if not order: raise HTTPException(404,'Order not found')
    if user.role!='owner' and order.customer_id!=user.id: raise HTTPException(403,'You can only request changes to your own order')
    if order.status!='In Production':
        raise HTTPException(409,f"Change requests are only allowed when the order is 'In Production' (Karigar Work / Stone Setting). Order {order.order_code} is currently '{order.status}' ({order.stage}).")
    new_req=(data.new_requirement or data.request_text).strip()
    if len(new_req)<8: raise HTTPException(422,'Please describe the new requirement in at least 8 characters.')
    old_req=(data.old_requirement or '').strip() or f"{order.item_name} ({order.purity} · {order.stage})"
    summary_text=f"{old_req} → {new_req}"
    r=ChangeRequest(order_id=order.id,customer_id=order.customer_id,old_requirement=old_req,new_requirement=new_req,request_text=summary_text[:500])
    db.add(r); db.commit(); db.refresh(r)
    return {'id':r.id,'status':r.status,'old_requirement':r.old_requirement,'new_requirement':r.new_requirement,'message':'Request submitted for owner review.'}
@app.patch('/api/requests/{request_id}')
def decide_request(request_id:int,data:DecisionIn,user:User=Depends(owner_only),db:Session=Depends(db_dep)):
    if data.decision not in ['Approved','Rejected']: raise HTTPException(422,'Decision must be Approved or Rejected')
    r=db.get(ChangeRequest,request_id)
    if not r: raise HTTPException(404,'Request not found')
    if r.status!='Pending Review': raise HTTPException(409,'This request has already been reviewed')
    r.status=data.decision; r.decision_note=data.note or None; db.commit()
    return {'id':r.id,'status':r.status,'message':f'Request {r.status.lower()}.'}

def local_intent(question:str, history_text:str=''):
    q=question.lower()
    if any(x in q for x in ['select *','drop table','sql','database query','raw query','dump db','show tables','db query']): return 'sql_blocked'
    if any(x in q for x in ['pay now','make payment','process payment','transfer money','complete payment','pay online']): return 'payment_tx'
    if any(x in q for x in ['approve request','reject request','approve the request','approve change']): return 'owner_approve'
    if any(x in q for x in ['change request','modification request','rose gold','ring size','change the gemstone','change my jewellery design','change in my jewellery','change confirmed gold weight','withdraw my pending','cancel my order','request a change','modify my order','change the gold colour','change the gold purity']): return 'change_request'
    if any(x in q for x in ['stock','inventory','maal','silver','platinum','out of stock','low stock','reserved','physical gold','branch','gemstone inventory','diamond inventory','karigar','sona','chandi']) and not any(x in q for x in ['my order','with the karigar','assigned to karigar']): return 'stock'
    if any(x in q for x in ['payment','outstanding','udhar','baaki','balance','paid','invoice','receipt','billing','collection','cash, upi','bank transfer','unpaid','sales','today\'s business','business summary','business performance','overview']): return 'payments' if any(x in q for x in ['payment','outstanding','udhar','baaki','balance','paid','invoice','receipt','billing','collection','cash, upi','bank transfer','unpaid']) else 'overview'
    if any(x in q for x in ['order','delivery','stage','polishing','casting','delayed','overdue','ready','previous','latest','purity','22k','18k','jewellery item','status','progress','sl-','collect','dispatched','notify','speak with','customer names','how many of them']): return 'orders'
    if history_text:
        ht=history_text.lower()
        if any(x in ht for x in ['delayed','overdue','pending order','active order']): return 'orders'
        if any(x in ht for x in ['outstanding','payment']): return 'payments'
        if any(x in ht for x in ['stock','inventory']): return 'stock'
    return 'help'

@app.post('/api/assistant/ask')
def ask(data:AskIn,user:User=Depends(current_user),db:Session=Depends(db_dep)):
    question=data.question.strip()
    ql=question.lower()
    hist_text=' '.join(t.text for t in data.history[-6:])
    intent=local_intent(question, hist_text)

    def req_json(r, o_lookup):
        o=o_lookup.get(r.order_id)
        return {'id':r.id,'order_code':o.order_code if o else '','request_text':r.request_text,'status':r.status,'decision_note':r.decision_note}

    # Strict ERP Guardrails & Authorized Data Retrieval
    if intent=='sql_blocked':
        return {'answer':'Access denied: Direct database or SQL queries are not permitted. Ask a natural-language question about authorized ERP workflows instead.','intent':'blocked','ai_used':False,'data':{},'disclaimer':'Prototype data only. Not connected to SocioLedger production systems.'}

    if user.role=='customer':
        own_orders=db.scalars(select(Order).where(Order.customer_id==user.id).order_by(Order.id.desc())).all()
        own_codes={o.order_code.lower() for o in own_orders}
        own_reqs=db.scalars(select(ChangeRequest).where(ChangeRequest.customer_id==user.id).order_by(ChangeRequest.id.desc())).all()
        o_map={o.id:o for o in own_orders}

        # Deny access if customer asks about another customer's order code or name
        mentioned_codes=re.findall(r'sl-\d+', ql)
        other_customers=[u.name.lower().split()[0] for u in db.scalars(select(User).where(User.id!=user.id, User.role=='customer')).all()]
        if any(c not in own_codes for c in mentioned_codes) or any(name in ql for name in other_customers) or 'another customer' in ql or 'other customer' in ql:
            return {'answer':'Access denied: Customer accounts can only view their own orders, payments, and requests. Access to another customer\'s order is restricted.','intent':'access_denied','ai_used':False,'data':{},'disclaimer':'Prototype data only. Not connected to SocioLedger production systems.'}

        # Business-wide stock is restricted from customers (unless asking about purity/weight of "my order" / "my jewellery")
        if intent=='stock' and not any(x in ql for x in ['my order','my jewellery','my item']):
            return {'answer':'Access denied: Business-wide stock and showroom inventory are restricted to Owner accounts. You can ask about your own orders, purity, payments, or change requests.','intent':'access_denied','ai_used':False,'data':{},'disclaimer':'Prototype data only. Not connected to SocioLedger production systems.'}

        facts={
            'customer':user.name,
            'orders':[order_json(o) for o in own_orders],
            'outstanding_total':round(sum(o.amount-o.paid for o in own_orders),2),
            'paid_total':round(sum(o.paid for o in own_orders),2),
            'requests':[req_json(r,o_map) for r in own_reqs],
        }
    else:
        all_orders=db.scalars(select(Order).order_by(Order.id.desc())).all()
        inventory=db.scalars(select(Inventory)).all()
        all_reqs=db.scalars(select(ChangeRequest).order_by(ChangeRequest.id.desc())).all()
        o_map={o.id:o for o in all_orders}
        inv_list=[{'item':i.item_name,'metal':i.metal,'purity':i.purity,'gross_g':i.gross_weight,'stone_g':i.stone_weight,'reserved_g':i.reserved_weight,'available_net_g':round(i.gross_weight-i.stone_weight-i.reserved_weight,2),'branch':i.branch} for i in inventory]
        facts={
            'inventory':inv_list,
            'orders':[order_json(o) for o in all_orders],
            'requests':[req_json(r,o_map) for r in all_reqs],
            'outstanding_total':round(sum(o.amount-o.paid for o in all_orders),2),
            'collected_total':round(sum(o.paid for o in all_orders),2),
            'sales_total':round(sum(o.amount for o in all_orders),2),
        }

    answer=None; ai_used=False
    if os.getenv('OPENAI_API_KEY'):
        try:
            from openai import OpenAI
            client=OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
            hist_msgs=[{'role':'assistant' if t.role=='assistant' else 'user','content':t.text} for t in data.history[-6:]]
            sys_msg=(
                'You are a concise multilingual jewellery ERP assistant. Explain ONLY the supplied authorized JSON facts. '
                'Never invent numbers, dates, weights, invoice links, cash/UPI splits, or karigar names that are not in the JSON facts. '
                'If the user asks for unavailable data (like making charges, exact net gold weight of an order, cash/UPI breakdown, payment dates, last-month comparison, or karigar names), clearly state that those specific details are unavailable in the demo records. '
                'If a customer asks to modify an order or gold weight, tell them to submit a Pending Review change request for owner approval. '
                'If asked to execute a payment transaction, state it requires confirmation and an authorized payment workflow. '
                'If asked to approve a request, remind the owner to check authorization and validate stock/cost in the Requests tab. '
                'Reply in the user\'s language and label figures as demo values.'
            )
            completion=client.chat.completions.create(
                model=os.getenv('OPENAI_MODEL','gpt-4o-mini'),
                temperature=0.1,
                messages=[{'role':'system','content':sys_msg}, *hist_msgs, {'role':'user','content':f'Question: {question}\nAuthorized backend facts: {facts}'}]
            )
            answer=completion.choices[0].message.content; ai_used=True
        except Exception:
            answer=None

    if not answer:
        orders_list=facts.get('orders',[])
        reqs_list=facts.get('requests',[])

        # Shared safety workflows
        if intent=='payment_tx':
            answer='Payment transactions cannot be executed directly in chat. Please confirm the amount and use an authorized payment workflow (no live payment gateway is connected in this demo).'
        elif intent=='owner_approve' and user.role=='owner':
            pend=[r for r in reqs_list if r['status']=='Pending Review']
            answer=(f"Authorization & validation required before approval: Please verify stock, making cost, and delivery feasibility, then approve or reject the {len(pend)} pending request(s) in the Requests tab.")
        elif intent=='change_request':
            if any(x in ql for x in ['status of my','been approved','rejected','modification request']):
                if reqs_list:
                    answer='Your change request status: '+'; '.join(f"{r['order_code']} [Old: {r.get('old_requirement','Original')} -> New: {r.get('new_requirement',r['request_text'])}]: {r['status']}"+(f" ({r['decision_note']})" if r['decision_note'] else '') for r in reqs_list)+'.'
                else:
                    answer='You have no recorded change requests yet. Open New Req to submit one.'
            else:
                eligible=[o['order_code'] for o in orders_list if o['status']=='In Production']
                locked=[f"{o['order_code']} ({o['status']})" for o in orders_list if o['status']!='In Production']
                elig_note=(f"Eligible 'In Production' orders: {', '.join(eligible)}. " if eligible else 'You currently have no orders in Production. ')
                lock_note=(f"Locked orders (cannot modify): {', '.join(locked)}." if locked else '')
                if 'gold weight' in ql or 'purity' in ql:
                    answer=f"Changing confirmed gold weight or purity strictly requires Owner Approval via a Change Request in New Req (only allowed while an order is 'In Production'). {elig_note}{lock_note}"
                else:
                    answer=f"Order modifications cannot be applied directly in chat and are only allowed while an order is 'In Production' (Karigar Work / Stone Setting) — not when Ready for Delivery or Delivered. {elig_note}{lock_note}"
        elif user.role=='customer':
            # Customer-specific unavailable data checks
            if any(x in ql for x in ['total weight','net gold weight','making charges','final weight','gemstones','diamonds','design details','customization details','payment history','last payment','invoice','receipt','payment methods','dispatched','notify','speak with']):
                if 'design' in ql or 'customization' in ql:
                    answer='Demo records store the item name, purity, production stage, and status for your orders, but detailed CAD design specs, stone weights, and making charges are unavailable in this prototype.'
                elif 'invoice' in ql or 'receipt' in ql or 'payment history' in ql or 'last payment' in ql or 'payment methods' in ql:
                    answer=f"Demo records show totals only (Paid: ₹{int(facts['paid_total']):,}, Remaining: ₹{int(facts['outstanding_total']):,}). Itemized payment dates, payment methods, and downloadable PDF invoices/receipts are unavailable in this demo."
                elif 'notify' in ql or 'speak with' in ql:
                    answer='Automated WhatsApp/SMS notifications and live showroom chat escalation are not connected in this prototype. You can track live status in My Orders or submit a Change Request for the owner.'
                else:
                    answer='Detailed order-level gross/net weights, making charges, and dispatch tracking numbers are unavailable in the current demo records. You can check your order purity, stage, status, and balance in My Orders.'
            elif intent=='payments':
                due_rows=[o for o in orders_list if o['outstanding']>0]
                total_amt=sum(o['amount'] for o in orders_list)
                answer=(
                    f"Demo billing summary for {user.name}: Total order value ₹{int(total_amt):,}, "
                    f"Paid ₹{int(facts['paid_total']):,}, Remaining balance ₹{int(facts['outstanding_total']):,}. "
                    +('Pending orders: '+'; '.join(f"{o['order_code']} (₹{int(o['outstanding']):,} due {o['due_date']})" for o in due_rows) if due_rows else 'All orders are fully paid.')
                )
            elif intent=='orders':
                code_match=[o for o in orders_list if o['order_code'].lower() in ql]
                if code_match:
                    o=code_match[0]
                    answer=f"Order {o['order_code']} ({o['item_name']}, {o['purity']}) is '{o['status']}' at stage '{o['stage']}', expected delivery {o['due_date']}. Total: ₹{int(o['amount']):,}, Paid: ₹{int(o['paid']):,}, Remaining: ₹{int(o['outstanding']):,}."
                elif 'previous' in ql or 'delivered' in ql:
                    prev=[o for o in orders_list if o['status']=='Delivered']
                    answer=('Your previous delivered orders: '+'; '.join(f"{o['order_code']} ({o['item_name']}, ₹{int(o['amount']):,})" for o in prev)) if prev else 'No previously delivered orders found.'
                elif 'latest' in ql:
                    o=orders_list[0]
                    answer=f"Your latest demo order is {o['order_code']} ({o['item_name']}, {o['purity']}), status '{o['status']}' at stage '{o['stage']}', due {o['due_date']}."
                elif 'ready' in ql or 'collect' in ql:
                    ready=[o for o in orders_list if o['status']=='Ready for Delivery']
                    answer=('Ready for delivery/collection: '+'; '.join(f"{o['order_code']} ({o['item_name']}, remaining ₹{int(o['outstanding']):,})" for o in ready)) if ready else 'None of your orders are marked Ready for Delivery yet.'
                elif 'delay' in ql or 'overdue' in ql:
                    delayed=[o for o in orders_list if o['status']=='Delayed']
                    answer=(f"You have {len(delayed)} delayed order(s): "+'; '.join(f"{o['order_code']} ({o['item_name']}, was due {o['due_date']}, currently in {o['stage']})" for o in delayed)+'. Specific delay reasons are not logged in demo records.') if delayed else 'None of your orders are delayed.'
                elif 'purity' in ql or '22k' in ql or '18k' in ql or 'jewellery item' in ql:
                    answer='Your ordered items & purities: '+'; '.join(f"{o['order_code']}: {o['item_name']} ({o['purity']})" for o in orders_list)+'.'
                else:
                    active=[o for o in orders_list if o['status']!='Delivered']
                    answer=f"You have {len(active)} active demo order(s) (out of {len(orders_list)} total): "+'; '.join(f"{o['order_code']} ({o['item_name']} · {o['status']} / {o['stage']}, due {o['due_date']})" for o in active)+'.'
            else:
                answer=f"Hi {user.name}! I can answer questions about your orders, manufacturing stages, purity, balances, and change requests. Pick a topic from Quick Questions below!"
        else:
            # OWNER LOGIC (with follow-up context + unavailable metric honesty)
            inv_list=facts.get('inventory',[])
            active=[o for o in orders_list if o['status']!='Delivered']
            delayed=[o for o in orders_list if o['status']=='Delayed']
            ready=[o for o in orders_list if o['status']=='Ready for Delivery']
            delivered=[o for o in orders_list if o['status']=='Delivered']

            if any(x in ql for x in ['average order completion','which karigar','issued to karigars','pending return from karigars','stock movement history','not been sold recently','highest inventory value','cash, upi','bank transfer','last month','after discounts and returns','missing manufacturing updates','visited']):
                answer='That specific operational breakdown (karigar-wise assignments, cash/UPI split, last-month comparison, stock movement logs, or completion averages) is unavailable in the current demo database. You can ask about current inventory weights by purity/branch, active/delayed orders, or total outstanding balances.'
            elif any(x in ql for x in ['customer names','their customer','who are they']) and ('delay' in hist_text.lower() or 'overdue' in hist_text.lower() or 'pending' in hist_text.lower()):
                target=delayed if ('delay' in hist_text.lower() or 'overdue' in hist_text.lower()) else active
                answer=('Here are the delayed orders with customer names and expected delivery dates: ' if target is delayed else 'Here are the active orders with customer names: ')+'; '.join(f"{o['order_code']} — {o['customer_name']} ({o['item_name']}, due {o['due_date']})" for o in target)+'.'
            elif any(x in ql for x in ['how many of them','of them']) and ('delay' in ql or 'overdue' in ql):
                answer=f"{len(delayed)} of the {len(active)} pending/active demo orders are delayed (past expected delivery): "+'; '.join(f"{o['order_code']} ({o['customer_name']}, due {o['due_date']})" for o in delayed)+'.'
            elif intent=='overview':
                answer=(
                    f"Demo Business Summary: {len(inv_list)} inventory SKUs, {len(active)} active orders ({len(delayed)} delayed, {len(ready)} ready for delivery), "
                    f"{len(delivered)} delivered orders, total sales value ₹{int(facts['sales_total']):,}, collected ₹{int(facts['collected_total']):,}, "
                    f"and total outstanding ₹{int(facts['outstanding_total']):,}. Note: today-only / monthly filter dates are not separated in demo records."
                )
            elif intent=='stock':
                if 'out of stock' in ql or 'low stock' in ql:
                    low=[x for x in inv_list if x['available_net_g']<35]
                    answer=('Lowest available net-weight items (<35g): '+'; '.join(f"{x['item']} ({x['purity']}, {x['available_net_g']} g net)" for x in low)) if low else 'No items are out of stock in the demo catalogue.'
                elif 'reserved' in ql:
                    tot_res=round(sum(x['reserved_g'] for x in inv_list),2)
                    answer=f"Total reserved stock across all demo items is {tot_res} g: "+'; '.join(f"{x['item']} ({x['purity']}): {x['reserved_g']} g reserved" for x in inv_list[:5])+'.'
                elif 'branch' in ql:
                    branches={}
                    for x in inv_list:
                        branches.setdefault(x['branch'],[]).append(f"{x['item']} ({x['available_net_g']} g net)")
                    answer='Branch inventory: '+' | '.join(f"{b}: {', '.join(items)}" for b,items in branches.items())+'.'
                elif 'by purity' in ql or 'physical gold' in ql:
                    by_p={}
                    for x in inv_list:
                        key=f"{x['purity']} {x['metal']}"
                        by_p[key]=round(by_p.get(key,0)+x['available_net_g'],2)
                    answer='Available net stock by purity: '+'; '.join(f"{k}: {v} g" for k,v in by_p.items())+'.'
                else:
                    purity_match=[x for x in inv_list if x['purity'].lower() in ql]
                    metal_match=[x for x in inv_list if x['metal'].lower() in ql]
                    use=purity_match or metal_match or inv_list
                    answer='Demo stock summary: '+'; '.join(f"{x['item']} ({x['purity']} {x['metal']}, {x['branch']}): {x['available_net_g']} g net" for x in use)+'.'
            elif intent=='orders':
                code_match=re.findall(r'sl-\d+', ql)
                if code_match:
                    found=[o for o in orders_list if o['order_code'].lower()==code_match[0]]
                    if found:
                        o=found[0]
                        answer=f"Order {o['order_code']} ({o['customer_name']} · {o['item_name']}) is '{o['status']}' at stage '{o['stage']}', due {o['due_date']}, outstanding ₹{int(o['outstanding']):,}."
                    else:
                        answer=f"Order {code_match[0].upper()} was not found in the demo database (cannot verify this order number)."
                elif 'riya' in ql or 'karan' in ql:
                    cname='Riya Shah' if 'riya' in ql else 'Karan Mehta'
                    c_orders=[o for o in orders_list if cname.lower() in o['customer_name'].lower()]
                    answer=f"{cname} has {len(c_orders)} demo order(s): "+'; '.join(f"{o['order_code']} ({o['item_name']} · {o['status']}, outstanding ₹{int(o['outstanding']):,})" for o in c_orders)+'.'
                elif 'delay' in ql or 'overdue' in ql:
                    answer=f"{len(delayed)} of {len(active)} active orders are delayed/overdue: "+'; '.join(f"{o['order_code']} ({o['customer_name']} · {o['item_name']}, due {o['due_date']})" for o in delayed)+'.'
                elif 'ready' in ql:
                    answer=f"{len(ready)} order(s) are Ready for Delivery: "+'; '.join(f"{o['order_code']} ({o['customer_name']} · {o['item_name']})" for o in ready)+'.'
                elif 'pending customer approvals' in ql:
                    pend_r=[r for r in reqs_list if r['status']=='Pending Review']
                    answer=f"There are {len(pend_r)} pending customer change request(s) awaiting owner review: "+'; '.join(f"{r['order_code']}: {r['request_text']}" for r in pend_r)+'.'
                elif 'polishing' in ql or 'casting' in ql:
                    answer='Current demo stages are Order Confirmed, Karigar Work, Stone Setting, Final QC, and Packing (no orders are specifically tagged Casting or Polishing in demo data).'
                else:
                    answer=f"You currently have {len(active)} pending/active orders (out of {len(orders_list)} total): "+'; '.join(f"{o['order_code']} ({o['customer_name']} · {o['status']} / {o['stage']})" for o in active[:6])+('.' if len(active)<=6 else '...')
            elif intent=='payments':
                due_rows=sorted([o for o in orders_list if o['outstanding']>0], key=lambda x: x['outstanding'], reverse=True)
                if 'highest' in ql and due_rows:
                    top=due_rows[0]
                    answer=f"Highest single-order balance is {top['order_code']} ({top['customer_name']}) with ₹{int(top['outstanding']):,} outstanding. Total across {len(due_rows)} unpaid/partial orders is ₹{int(facts['outstanding_total']):,}."
                elif 'overdue' in ql:
                    today_str=datetime.now().strftime('%Y-%m-%d')
                    od=[o for o in due_rows if o['due_date']<today_str]
                    answer=f"Customers with overdue balances: "+'; '.join(f"{o['customer_name']} ({o['order_code']}: ₹{int(o['outstanding']):,}, due {o['due_date']})" for o in od)+'.'
                else:
                    answer=f"Total demo outstanding is ₹{int(facts['outstanding_total']):,} (Collected: ₹{int(facts['collected_total']):,}) across {len(due_rows)} order(s): "+'; '.join(f"{o['order_code']} ({o['customer_name']}: ₹{int(o['outstanding']):,})" for o in due_rows[:5])+'.'
            else:
                answer='Cannot verify that specific query from demo ERP records. Try asking about gold/silver stock, active or delayed orders, or customer outstanding payments—or pick one from Quick Questions!'
    return {'answer':answer,'intent':intent,'ai_used':ai_used,'data':facts,'disclaimer':'Prototype data only. Not connected to SocioLedger production systems.'}
