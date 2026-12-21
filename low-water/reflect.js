// The reflection is projected from the same camera as the view, including
// the roll of a boat. Discard the bed and the underwater portions of piers
// from the reflected frustum. A mirror that only flips Y includes both.
const mirrorView={value:new T.Matrix4()},mirrorReady={value:0}
const waterClip=new T.Plane(),cPlane=new T.Vector4(),farCorner=new T.Vector4()
function drawRiver(){
 mirrorReady.value=0
 if(C.position.y<=sea+.014)return
 const width=[384,576,800,1024][quality]
 const h=Math.round(width/Math.max(.725,C.aspect))
 if(target.width!==width||target.height!==h)target.setSize(width,h)
 mirror.copy(C,false)
 mirror.position.y=2*sea-C.position.y
 mirror.rotation.set(-C.rotation.x,C.rotation.y,-C.rotation.z,'YXZ')
 mirror.updateMatrixWorld(true)
 const proj=mirror.projectionMatrix,raw=proj.elements
 // Keep a rim outside the view for ripples at the edges.
 raw[0]*=.96;raw[5]*=.923
 mirrorView.value.multiplyMatrices(proj,mirror.matrixWorldInverse)
 waterClip.setComponents(0,1,0,-sea+.004)
 waterClip.applyMatrix4(mirror.matrixWorldInverse)
 cPlane.set(...waterClip.normal.toArray(),waterClip.constant)
 farCorner.set((Math.sign(cPlane.x)+raw[8])/raw[0],(Math.sign(cPlane.y)+raw[9])/raw[5],-1,(1+raw[10])/raw[14])
 const k=cPlane.dot(farCorner)
 if(k<.012)return
 cPlane.multiplyScalar(2/k)
 raw[2]=cPlane.x;raw[6]=cPlane.y;raw[10]=cPlane.z+1;raw[14]=cPlane.w
 mirror.projectionMatrixInverse.copy(proj).invert()
 sky.position.copy(mirror.position)
 C.visible=water.visible=false
 const dest=R.getRenderTarget()
 R.setRenderTarget(target)
 R.render(S,mirror)
 R.setRenderTarget(dest)
 C.visible=water.visible=true
 mirrorReady.value=1
 sky.position.copy(C.position)
}
