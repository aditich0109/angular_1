from datetime import datetime
from pydantic import BaseModel
class Inventory(BaseModel):
    id:int
    serverId:str
    serverName:str
    osVersion:str
    status:str
    creationDate:datetime


# for POST and PUT requests
class InventoryCreate(BaseModel):
    serverId: str
    serverName: str
    osVersion: str
    status: str


class TransactionCreate(BaseModel):
    serverId: str
    patchdetails: str
    patchingDate: datetime | None = None



