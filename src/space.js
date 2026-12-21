function accessReport(p, selectedItem=null) {
  const n=p.items.indexOf(selectedItem);
  const hits=clashes(p).filter(([a,b])=>n<0 || n===a || n===b);
  const label=i=> (i+1)+' · '+types[p.items[i].kind].name;
  return hits.length ? '<details class="bedAlert" '+(n>=0?'open':'')+'><summary>'+hits.length+
    ' possible tool conflicts</summary>'+hits.map(([a,b,t])=>'<p>'+t+' · '+label(a)+' ↔ '+label(b)+'</p>').join('')+
    '<small>Estimated tool space. Check actual tool sizes before printing.</small></details>' : '';
}
function accessDialog(i) {
  const a=access(i,P.grid);
  dialog('Tool clearance','<p>Reserve space beyond the holder in mm. Add the vertical travel needed to lift the tool out. Depth starts at the board face.</p>'+
    '<div class="dual">'+spaceFields.map(([k,label,min,max])=>number(k,label,a[k],min,max)).join('')+'</div>'+
    '<p>Estimates only. The dashed outline includes lift. These values do not resize the print.</p>'+
    footer('applySpace','Apply',btn('resetSpace','undo-2','Reset estimates','border','Reset')));
}
// Pick matching edge slots only. Compare in wall coordinates across panels.
function linksFor(p) {
  if (!p.links) return [];
  const parts=[], occupied=p.items.map(i=>footprint(i,p));
  const edges=p.boards.map(b=>{
    const slots=holes(b,p.grid).list.filter(h=>!h.blocked && h.x>=16 && h.y>=13 && b.w-h.x>=16 && b.h-h.y>=19);
    return slots.map(h=>({x:round(b.x+h.x),y:round(b.y+h.y)}));
  });
  const blocked=p.boards.map(b=>p.grid.blocked?holes(b,p.grid).list.filter(pt=>pt.blocked):[]);
  for (const [a,A] of p.boards.entries()) for (const [b,B] of p.boards.entries()) {
    if (a===b) continue;
    for(const vertical of [false,true]) {
      const along=vertical?'y':'x', across=vertical?'x':'y', size=vertical?'h':'w', width=vertical?'w':'h';
      const end=A[along]+A[size], gap=B[along]-end;
      const lo=Math.max(A[across],B[across]), hi=Math.min(A[across]+A[width],B[across]+B[width]);
      if(gap<0||gap>128||hi-lo<32) continue;
      const targets=new Map();
      for(const h of edges[b]) if(h[along]-B[along]<=p.grid[vertical?'pitchY':'pitch']+20 &&
        (!targets.has(h[across])||h[along]<targets.get(h[across])[along])) targets.set(h[across],h);
      const candidates=[];
      for(const h of edges[a]) {
        const second=targets.get(h[across]);
        if(!second || end-h[along]>p.grid[vertical?'pitchY':'pitch']+20) continue;
        const span=round(second[along]-h[along]);
        if(span<30||span>160) continue;
        const box={x:h.x-16,y:h.y-13,w:32+(vertical?0:span),h:32+(vertical?span:0)};
        if (p.boards.some((o,j)=>j!==a && j!==b && overlaps(o,box,2))) continue;
        if ([a,b].some(j=>blocked[j].some(pt=>
          pt.blocked && overlaps(box,{x:p.boards[j].x+pt.x-9,y:p.boards[j].y+pt.y-9,w:18,h:18},2)))) continue;
        candidates.push({a,b,vertical,span,first:h,second,box});
      }
      for(const f of p.links===2?[0.25,0.75]:[0.5]) {
        const score=c=>Math.abs(c.first[across]-lo-(hi-lo)*f)+c.span*0.1;
        candidates.sort((a,b)=>score(a)-score(b));
        const c=candidates.find(c=>!occupied.some(o=>overlaps(o,c.box,2)));
        if (!c) break;
        occupied.push(c.box);
        parts.push({...c,id:'link-'+[A.id,B.id,c.first.x,c.first.y].join('-'),kind:'test',
          p:{bridgeSpan:c.span,vertical},color:'#525866'});
      }
    }
  }
  return parts;
}
const linkName=(i,n)=>'Link '+(n+1)+' · P'+(i.a+1)+'–P'+(i.b+1)+' · '+i.span+' mm';
function linksDialog() {
  const links=linksFor(P);
  dialog('Board connectors','<p>Align adjacent panels with two twist locks per link. Mount each board independently. Links automatically move to free slots when the layout changes.</p>'+
    '<div class="row">'+[0,1,2].map(n=>btn('links'+n,null,'Links per seam',n===(P.links||0)?'primary':'border',n===0?'Off':n+' per seam')).join('')+'</div>'+
    '<p>'+links.length+' links · '+(2*links.length)+' clips</p>'+
    links.map((i,n)=>'<p>'+linkName(i,n)+' · '+(i.vertical?'vertical':'horizontal')+'</p>').join('')+
    (P.links && !links.length?'<p class="bedAlert">No free, aligned slots found. Check the panel spacing, hole rows and nearby holders.</p>':'')+
    '<p>Confirm 30–160 mm center distances before printing. Print links flat on their backs. Auto links are included in the project export and print plan.</p>'+
    btn('bridge','ruler','Measured horizontal connector','border wide','Manual link · 3MF'));
}
