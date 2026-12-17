"""Train using EMNIST ByClass train images and labels (gzip IDX), in that order.
Python 3.9, torch 2.6, numpy 2. Output is little-endian float32 in layer order.
"""
import sys, gzip, zlib
import torch
import numpy as np
from torch import nn
from torch.nn import functional as F

torch.manual_seed(17)
torch.set_num_threads(4)
raw = zlib.decompressobj(31).decompress(open(sys.argv[1],'rb').read(),16+784*120000)[16:]
x = torch.tensor(np.frombuffer(raw,np.uint8)[:len(raw)//784*784].reshape(-1,28,28).transpose(0,2,1))
y = torch.tensor(np.frombuffer(gzip.open(sys.argv[2]).read()[8:8+len(x)],np.uint8)).long()
print(x.shape,y.bincount())

def normalize(batch):
    dims = []
    for axis in [1,2]:
        ink = (batch>70).any(axis).float()
        lo, hi = ink.argmax(1), 27-ink.flip(1).argmax(1)
        dims.append((lo+hi+1,hi-lo+1))
    size = torch.maximum(dims[0][1],dims[1][1])
    t = (torch.arange(20)-9.5)/18
    u,v = [(center[:,None]/2+size[:,None]*t)/14-1 for center,_ in dims]
    grid = torch.stack(torch.broadcast_tensors(u[:,None,:],v[:,:,None]),-1)
    return F.grid_sample(batch[:,None].float()/255,grid,align_corners=False)

x = torch.cat([normalize(batch) for batch in x.split(1024)])
device = 'mps' if torch.backends.mps.is_available() else 'cpu'
print(device)
model = nn.Sequential(nn.Conv2d(1,12,3,padding=1),nn.ReLU(),nn.MaxPool2d(2),
    nn.Conv2d(12,24,3,padding=1),nn.ReLU(),nn.MaxPool2d(2),
    nn.Conv2d(24,32,3,padding=1),nn.ReLU(),nn.Flatten(),nn.Dropout(.2),nn.Linear(800,62)).to(device)
opt = torch.optim.AdamW(model.parameters(),lr=.003)
weights = y.bincount().float().pow(-.65)[y[:-2000]]
for epoch in range(8):
    model.train()
    if epoch == 5:
        opt.param_groups[0]['lr']=.001
    for ids in torch.multinomial(weights,85000,replacement=True).split(256):
        a = x[ids].to(device)
        amt = torch.rand(len(ids),1,1,1,device=device)-.7
        a = a+amt.relu()*(F.max_pool2d(a,3,1,1)-a)+(-amt).relu()*(-F.max_pool2d(-a,3,1,1)-a)
        a = ((a-.5)*2+.5).clamp(0,1)
        loss = F.cross_entropy(model(a),y[ids].to(device))
        opt.zero_grad()
        loss.backward()
        opt.step()
    model.eval()
    with torch.no_grad():
        print(epoch,(model(x[-2000:].to(device)).argmax(1).cpu()==y[-2000:]).float().mean())
        with open('ocr.bin','wb') as out:
            for param in model.parameters():
                param.cpu().numpy().astype('<f4').tofile(out)
