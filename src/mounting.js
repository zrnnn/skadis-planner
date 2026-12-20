const railGuide='https://www.ikea.com/om/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf#page=6';
function railTables(p) {
 const e=extent(p), boards=p.boards, pos=b=>'P'+(boards.indexOf(b)+1);
 const rows=boards.map(b=>{
   const r=railFor(b),x=r&&b.x-e.x+r.left;
   const centers=r?.calibrated?[fmt(x),fmt(x+r.span)].join(' / '):'—';
   return '<tr><th>'+pos(b)+'</th><td>'+b.w+' × '+b.h+'</td><td>'+(r?fmt(r.span):'—')+'</td><td>'+centers+'</td><td>'+(r?.calibrated?fmt(b.y-e.y+r.top):'Measure')+'</td></tr>';
 }).join('');
 const gaps=boardGaps(boards).map(({a,b,axis,gap})=>{
   const r=railFor(a), s=railFor(b), across=axis==='x';
   let value='—';
   if(r&&s){
     if(across)value=fmt(b.x+s.left-a.x-r.left-r.span);
     else if(r.calibrated&&s.calibrated)value=fmt(b.y+s.top-a.y-r.top);
     else if(!r.calibrated&&!s.calibrated)value=fmt(b.y-a.y);
     if(value!=='—'&&(!r.calibrated||!s.calibrated))value+='*';
   }
   return '<tr><th>'+pos(a)+' → '+pos(b)+'</th><td>'+(across?'Horizontal':'Vertical')+'</td><td>'+fmt(gap)+'</td><td>'+value+'</td></tr>';
 }).join('');
 return '<div class="railTables"><h3>Wall screws · mm</h3><table><thead><tr><th>Panel</th><th>W × H</th><th>Hole spacing</th><th>X₁ / X₂</th><th>Y</th></tr></thead><tbody>'+rows+'</tbody></table>'+
 '<p>X and Y start at the top left of the entire layout. Enter measured rail offsets to show screw centers. Verify against the physical rail before drilling.</p>'+
 (gaps?'<h3>Between panels · mm</h3><table><thead><tr><th>Panels</th><th>Axis</th><th>Edge gap</th><th>Screw spacing</th></tr></thead><tbody>'+gaps+'</tbody></table><p>Spacing is measured along the indicated axis, between adjacent screw centers. * Assumes centered rails or equal top offsets.</p>':'')+
 '<p>Slot pitch '+fmt(p.grid.pitch)+' × '+fmt(p.grid.pitchY)+' mm · stagger '+fmt(p.grid.shift)+' × '+fmt(p.grid.shiftY)+' mm. Slots and wall screws are separate.</p></div>';
}
function mountingDialog(id=board().id){
 const b=P.boards.find(b=>b.id===id),r=railFor(b);
 const options=P.boards.map((a,n)=>'<option value="'+a.id+'" '+(a===b?'selected':'')+'>P'+(n+1)+' · '+a.w+' × '+a.h+' mm</option>').join('');
 dialog('Dimensions', '<div class="row"><label for="railBoard">Mounting rail</label><select id="railBoard">'+options+'</select></div>'+
 '<p>Measure from the left and top edges of this panel to the first screw center. The second screw is on the same horizontal line.</p>'+
 '<div class="railFields">'+number('railSpan','Hole spacing',r?.span??'',1,b.w,.1)+number('railLeft','From left',r?.left??'',0,b.w,.1)+number('railTop','From top',r?.calibrated?r.top:'',0,b.h,.1)+'</div>'+
 '<p>Standard screw spacing from <a target="_blank" rel="noopener" href="'+railGuide+'">IKEA, pages 6–7</a>. A centered rail is assumed until you measure it.</p>'+
 footer('saveRail','Apply measurements',btn('resetRail',null,'Remove custom measurements','border','Reset panel'))+
 '<hr>'+railTables(P)+btn('printPlan','printer','Open printable plan','border wide','Build &amp; print plan'),true);
 $('#railBoard').onchange=e=>mountingDialog(e.target.value);
}
function setRail(save){
 const id=$('#railBoard').value;
 if(save && ['railSpan','railLeft','railTop'].some(k=>!$('#n-'+k).checkValidity()))return fail(Error('Enter all three measurements in millimeters, to one decimal place.'));
 const boards=P.boards.map(b=>{
   if(b.id!==id)return b;
   const copy={...b};
   if(save)copy.rail={span:val('railSpan'),left:val('railLeft'),top:val('railTop')};
   else delete copy.rail;
   return copy;
 });
 if(commit({...P,boards},id)){
   cam.measure=true;cam.three=false;resetView();toggles();
 }
}
