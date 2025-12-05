import logging
import time
from datetime import datetime
from fastapi import APIRouter, HTTPException
from config.db import conn
from dependency.auth import require_role, oauth2_scheme
from models.index import inventory,transaction,users,revoked_tokens
from schemas.index import Inventory,InventoryCreate,TransactionCreate
from fastapi import Depends
from fastapi.security import OAuth2PasswordRequestForm
from auth import create_access_token, verify_token
from passlib.context import CryptContext


#  Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
user=APIRouter()

@user.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    # fetch the user from db
    result = conn.execute(users.select().where(users.c.username == form_data.username)).fetchone()
    if not result:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # get stored password from db
    stored_pw = result.password
    valid = False
    try:
        # If stored password has a scheme recognized by passlib
        if pwd_context.identify(stored_pw):
            valid = pwd_context.verify(form_data.password, stored_pw)
        else:
            # Fallback: plaintext comparison
            valid = (stored_pw == form_data.password)
    except Exception as e:
        # Any exception during verification should be treated as invalid credentials
        logger.warning(f"Password verify error for user {form_data.username}: {e}")
        valid = False

    if not valid:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # If the password was plaintext (fallback), re-hash and update the DB now
    if not pwd_context.identify(stored_pw):
        try:
            new_hash = pwd_context.hash(form_data.password)
            conn.execute(users.update().where(users.c.username == form_data.username).values(password=new_hash))
            conn.commit()
            logger.info(f"Upgraded password storage to hashed for user: {form_data.username}")
        except Exception as e:
            logger.warning(f"Failed to upgrade plaintext password to hash for {form_data.username}: {e}")

    token = create_access_token({"sub": result.username, "role": result.role})
    return {"access_token": token, "token_type": "bearer"}


@user.post("/logout")
async def logout(token: str = Depends(oauth2_scheme)):
    # Only valid tokens can be revoked. Decode and store the jti in DB.
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    jti = payload.get("jti")
    exp = payload.get("exp")
    if not jti:
        # Token doesn't have a jti; cannot revoke
        raise HTTPException(status_code=400, detail="Token cannot be revoked")
    # Check if already revoked
    existing = conn.execute(revoked_tokens.select().where(revoked_tokens.c.jti == jti)).fetchone()
    if existing:
        return {"message": "Token already revoked"}
    # Convert exp timestamp to datetime if provided (JWT exp is numeric)
    expires_at = None
    if exp:
        try:
            # exp from jose decode is a datetime if configured else numeric; handle both
            if isinstance(exp, (int, float)):
                from datetime import datetime as _dt
                expires_at = _dt.utcfromtimestamp(exp)
            else:
                expires_at = exp
        except Exception:
            expires_at = None
    conn.execute(revoked_tokens.insert().values(jti=jti, expires_at=expires_at))
    conn.commit()
    return {"message": "Token revoked"}


@user.get("/")
async def read_data():
    start = time.time()
    logger.info("GET /inventory - Fetching all inventory records")
    rows = conn.execute(inventory.select()).fetchall()
    duration = time.time() - start
    logger.info(f"GET /inventory completed in {duration:.2f}s, rows fetched: {len(rows)}")
    return [dict(row._mapping) for row in rows] 

# Get inventory by ID (Viewer role)
@user.get("/{id}")
async def read_one(id:int,user=Depends(require_role("viewer"))): 
    start = time.time()
    logger.info(f"GET /inventory/{id} - Fetching inventory item")
    result = conn.execute(inventory.select().where(inventory.c.id == id)).fetchone()
    if not result:
        logger.error(f"Inventory item with ID {id} not found")
        raise HTTPException(status_code=404, detail="Item not found")
    logger.info(f"GET /inventory/{id} completed in {time.time() - start:.2f}s")
    return dict(result._mapping)


#Create inventory item (Admin role)
@user.post("/")
async def create_item(item:InventoryCreate, user=Depends(require_role("admin")) ):
    start = time.time()
    logger.info(f"POST /inventory - Creating item: {item.dict()}")
    new_item={
        "serverId":item.serverId,
        "serverName":item.serverName,
        "osVersion": item.osVersion,
        "status": item.status
    }
    result = conn.execute(inventory.insert().values(new_item))
    conn.commit()
    created = conn.execute(inventory.select().where(inventory.c.id == result.lastrowid)).fetchone()
    logger.info(f"Inventory created with ID: {result.lastrowid} in {time.time() - start:.2f}s")
    return dict(created._mapping)


#Update inventory item (Admin role)
@user.put("/{id}")
async def update_item(id:int,item:InventoryCreate,user=Depends(require_role("admin"))):
    start = time.time()
    logger.info(f"PUT /inventory/{id} - Updating item: {item.dict()}")

    result = conn.execute(inventory.update().values(
        serverId=item.serverId,
        serverName=item.serverName,
        osVersion=item.osVersion,
        status=item.status
    ).where(inventory.c.id == id))
    if result.rowcount == 0:
        logger.error(f"Inventory item with ID {id} not found for update")
        raise HTTPException(status_code=404, detail="Item not found")
    conn.commit()
    updated = conn.execute(inventory.select().where(inventory.c.id == id)).fetchone()
    logger.info(f"Inventory updated with ID: {id} in {time.time() - start:.2f}s")
    return dict(updated._mapping)


#delete inventory item (Admin role)
@user.delete("/{id}")
async def delete_item(id: int,user=Depends(require_role("admin"))):
    start = time.time()
    logger.info(f"DELETE /inventory/{id} - Deleting item")
    result = conn.execute(inventory.delete().where(inventory.c.id == id))
    if result.rowcount == 0:
        logger.error(f"Inventory item with ID {id} not found for deletion")
        raise HTTPException(status_code=404, detail="Item not found")
    conn.commit()
    logger.info(f"Inventory item with ID {id} deleted in {time.time() - start:.2f}s")
    return {"message": "Item deleted"}


#create transaction record(user role)
@user.post("/transaction/")
async def create_transaction(item: TransactionCreate,user=Depends(require_role("user"))):
    start = time.time()
    logger.info(f"POST /inventory/transaction - Creating transaction for serverId: {item.serverId}")

    inv = conn.execute(inventory.select().where(inventory.c.serverId == item.serverId)).fetchone()
    if not inv:
        logger.error(f"Invalid serverId: {item.serverId}")
        raise HTTPException(status_code=400, detail="Invalid serverId")

    # Prepare transaction data
    new_txn = {
        "serverId": item.serverId,
        "patchdetails": item.patchdetails,
        "patchingDate": item.patchingDate or datetime.utcnow()
    }

    # Insert transaction
    result = conn.execute(transaction.insert().values(new_txn))
    conn.commit()
    created_id = result.inserted_primary_key[0]
    created = conn.execute(transaction.select().where(transaction.c.id == created_id)).fetchone()
    logger.info(f"Transaction created with ID: {created_id} in {time.time() - start:.2f}s")
    return dict(created._mapping)

#Get transactions by serverId (Viewer role)
@user.get("/transaction/{serverId}")
async def get_transactions_by_server(serverId: str,user=Depends(require_role("viewer"))):
    start = time.time()
    logger.info(f"GET /inventory/transaction/{serverId} - Fetching transactions")

    rows = conn.execute(transaction.select().where(transaction.c.serverId == serverId)).fetchall()
    logger.info(f"Fetched {len(rows)} transactions for serverId {serverId} in {time.time() - start:.2f}s")
    return [dict(row._mapping) for row in rows]


# Filter inventory (Viewer role)
@user.get("/filter/")
async def filter_inventory(status: str | None = None,user=Depends(require_role("viewer"))):
    start = time.time()
    logger.info(f"GET /inventory/filter - Filtering by status: {status}")
    query = inventory.select()
    if status:
        query = query.where(inventory.c.status == status)
    rows = conn.execute(query).fetchall()
    logger.info(f"Filter completed in {time.time() - start:.2f}s, rows fetched: {len(rows)}")
    return [dict(row._mapping) for row in rows]

# master inventory with transactions (Viewer role)
@user.get("/master/")
async def get_inventory_with_transactions(user=Depends(require_role("viewer"))):
    start = time.time()
    logger.info("GET /inventory/master - Fetching inventory with transactions")

    # Fetch all inventory records
    inventory_rows = conn.execute(inventory.select()).fetchall()
    result = []
    for inv in inventory_rows:
        inv_dict = dict(inv._mapping)
        # Fetch transactions for this serverId
        txn_rows = conn.execute(transaction.select().where(transaction.c.serverId == inv_dict["serverId"])).fetchall()
        inv_dict["transactions"] = [dict(txn._mapping) for txn in txn_rows]
    result.append(inv_dict)
    logger.info(f"Master data fetched in {time.time() - start:.2f}s, inventory count: {len(result)}")
    return result
