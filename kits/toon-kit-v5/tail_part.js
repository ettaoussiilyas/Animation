function lay(p,fn){ctx.save();ctx.translate(cam.x*(1-p),cam.y*(1-p));fn();ctx.restore();}
