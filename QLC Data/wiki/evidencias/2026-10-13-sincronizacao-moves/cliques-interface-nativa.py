from pathlib import Path
import ctypes,ctypes.util,time,re,subprocess,json
from PIL import ImageGrab
x=ctypes.CDLL(ctypes.util.find_library('X11'))
x.XOpenDisplay.argtypes=[ctypes.c_char_p];x.XOpenDisplay.restype=ctypes.c_void_p
x.XResizeWindow.argtypes=[ctypes.c_void_p,ctypes.c_ulong,ctypes.c_uint,ctypes.c_uint]
x.XMoveWindow.argtypes=[ctypes.c_void_p,ctypes.c_ulong,ctypes.c_int,ctypes.c_int]
x.XFlush.argtypes=[ctypes.c_void_p]
d=x.XOpenDisplay(b':101');assert d
x.XDefaultRootWindow.argtypes=[ctypes.c_void_p];x.XDefaultRootWindow.restype=ctypes.c_ulong
root=x.XDefaultRootWindow(d);x.XQueryTree.argtypes=[ctypes.c_void_p,ctypes.c_ulong,ctypes.POINTER(ctypes.c_ulong),ctypes.POINTER(ctypes.c_ulong),ctypes.POINTER(ctypes.POINTER(ctypes.c_ulong)),ctypes.POINTER(ctypes.c_uint)];x.XFetchName.argtypes=[ctypes.c_void_p,ctypes.c_ulong,ctypes.POINTER(ctypes.c_char_p)]
a=ctypes.c_ulong();b=ctypes.c_ulong();children=ctypes.POINTER(ctypes.c_ulong)();n=ctypes.c_uint();x.XQueryTree(d,root,ctypes.byref(a),ctypes.byref(b),ctypes.byref(children),ctypes.byref(n));w=None
for i in range(n.value):
 name=ctypes.c_char_p();x.XFetchName(d,children[i],ctypes.byref(name))
 if name.value and b'Q Light Controller Plus -' in name.value:w=children[i]
assert w
x.XMoveWindow(d,w,0,0);x.XResizeWindow(d,w,1920,1080);x.XFlush(d);time.sleep(1)

test=ctypes.CDLL(ctypes.util.find_library('Xtst'))
test.XTestFakeMotionEvent.argtypes=[ctypes.c_void_p,ctypes.c_int,ctypes.c_int,ctypes.c_int,ctypes.c_ulong]
test.XTestFakeButtonEvent.argtypes=[ctypes.c_void_p,ctypes.c_uint,ctypes.c_int,ctypes.c_ulong]
x.XResizeWindow(d,w,1920,1080);x.XFlush(d);time.sleep(1)
def clique(px,py):
 test.XTestFakeMotionEvent(d,-1,px,py,0)
 test.XTestFakeButtonEvent(d,1,1,0);test.XTestFakeButtonEvent(d,1,0,0)
 test.XTestFakeMotionEvent(d,-1,1918,1078,0);x.XFlush(d);time.sleep(1)

import sys
for value in sys.argv[1:]:
 px,py=map(int,value.split(","));clique(px,py)
