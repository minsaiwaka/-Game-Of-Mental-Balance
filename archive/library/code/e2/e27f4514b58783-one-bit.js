(function(){
 'use strict';
 const matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 function render(canvas,cell=2){const c=canvas.getContext('2d',{willReadFrequently:true}),im=c.getImageData(0,0,canvas.width,canvas.height),p=im.data,w=im.width;
  for(let y=0;y<im.height;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,l=(.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]-128)*1.65+128,t=(matrix[((Math.floor(y/cell)&3)*4)+(Math.floor(x/cell)&3)]+.5)*16,v=l>t?255:0;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}
  c.putImageData(im,0,0);c.imageSmoothingEnabled=false;
 }
 window.OneBit={render};
})();
