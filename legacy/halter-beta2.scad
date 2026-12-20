// Pegboard Workshop · Maße in mm. X rechts, -Y nach vorn, Z nach oben.
// Die Exportwerte werden vor diesem Modul eingesetzt.
$fn = 48;
eps = 0.02;
back = 3.6;

// Grundform mit gerundeten, senkrechten Kanten
module block(w,d,h,r=3) {
    translate([-w/2,-d,0]) linear_extrude(h)
    translate([r,r]) offset(r=r) square([w-2*r,d-2*r]);
}
// Profil im Koordinatensystem (Tiefe,Höhe), extrudiert von links nach rechts
module profile(width) {
    translate([-width/2,0,0])
    multmatrix([[0,0,1,0],[1,0,0,0],[0,1,0,0],[0,0,0,1]])
        linear_extrude(height=width) children();
}
module clip(){
    // Flat facets at the print bed. The shaft stays inside the rotation envelope.
    dia=slotW-2*sidePlay;
    t=dia*cos(22.5);
    neck=boardT+back+backPlay;
    bar=slotH-slotW+1;
    // Rounded key, shoulder and scalloped thumb grip, laid flat on the bed.
    linear_extrude(t) {
        translate([0,neck+1.5]) offset(r=0.85) square([bar-1.7,1.3],center=true);
        difference(){
            union(){
                translate([0,-1.6]) offset(r=1.1) square([16.8,1],center=true);
                translate([0,-6]) offset(r=2) square([10,4],center=true);
            }
            for(x=[-7,7]) translate([x,-6]) circle(r=1.25);
        }
    }
    translate([0,-1,t/2]) rotate([-90,0,0]) rotate([0,0,22.5]) cylinder(d=dia,h=neck+2,$fn=8);
}
// Looking at the board, rotate the vertical key clockwise until horizontal.
// The shoulder meets two opposing stops. Reverse rotation is still possible.
module stops(){
    half=(slotW-2*sidePlay)*cos(22.5)/2;
    for(sign=[-1,1])
        translate([sign*7.4,-back+0.3,H-anchor-sign*(half+1.85)])
            rotate([90,0,0]) cylinder(r=1.7,h=2.1,$fn=24);
}
module socket(){
    translate([0,1,H-anchor]) rotate([90,0,0]) linear_extrude(back+2)
        hull() for(z=[-1,1]) translate([0,z*(slotH-slotW)/2]) circle(d=slotW+0.5);
}
module plate(backT=back) {
    // Continuous spine with two rounded ears and a lowered center.
    h=kind=="test"?H:H-16;
    rotate([90,0,0]) linear_extrude(backT) {
        translate([0,h/2]) offset(r=4.17) square([W-8.34,h-8.34],center=true);
        if(span>0) for(x=[-span/2,span/2])
            translate([x,H-14]) offset(r=8) square([10,12],center=true);
    }
}
module ribs(h){
    for(x=[-5,0,5])
        translate([x,-D-0.1,h/2]) rotate([90,0,0])
        linear_extrude(1.05,center=true) hull()
            for(z=[-1,1]) translate([0,z*min(6,h*0.19)]) circle(r=1.15);
}
module bin() {
    h=H-28;
    difference(){
        block(W,D,h,9);
        translate([0,-wall,wall]) block(W-2*wall,D-2*wall,H,9-wall);
        // Finger recess in the front edge
        translate([0,-D+wall+1,h+1]) rotate([90,0,0]) linear_extrude(wall+2)
            offset(r=6) square([min(58,W*.48)-12,9],center=true);
        ribs(h);
    }
    if(count>1) for(i=[1:count-1])
        translate([-W/2+i*W/count-wall/2,-D+wall-eps,wall-eps])
        hull(){
            cube([wall,D-2*wall+2*eps,h-wall-11]);
            translate([0,14,0]) cube([wall,D-2*wall-14+2*eps,h-wall-3]);
        }
}
module tray() {
    if (count>1)
        for(i=[1:count-1]) translate([-W/2+i*W/count-wall/2,-D+wall-eps,wall-eps])
            cube([wall,D-2*wall+2*eps,rim-wall-1]);

    difference(){
        block(W,D,rim,8);
        ribs(rim);
        translate([0,-wall,wall]) block(W-2*wall,D-2*wall,rim,8-wall);
    }
}
module cup(){
    // Steg bis zur runden Becherwand, ebener Rücken
    flat = min(W-8, max(32,span+14));
    translate([-flat/2,-W*0.30,0]) cube([flat,W*0.30,H-28]);
    translate([0,-W/2-3,0]) cylinder(d=W,h=H-28,$fn=80);
}
module pencil(){
    difference(){
        cup();
        for(a=[-10,0,10]) translate([0,-W/2-3,(H-28)/2]) rotate([0,0,a])
            translate([0,-W/2-0.3,0]) rotate([90,0,0]) linear_extrude(1.9,center=true)
            hull() for(z=[-7,7]) translate([0,z]) circle(r=1.2);
        translate([0,-W/2-3,wall]) cylinder(d=W-2*wall,h=H,$fn=80);
    }
}
module rack(){

    difference(){
        block(W,D,shelf,8);
        ribs(shelf);
        for(i=[0:count-1])
            translate([(i-(count-1)/2)*(hole+bridge),-D/2-2,-1])
                {
                    cylinder(d=hole,h=shelf+2);
                    translate([0,0,shelf-0.4]) cylinder(d1=hole,d2=hole+3.2,h=1.6);
                }
    }
}
module ledge(){
    block(W,D,wall,8);
    translate([0,-D+2,wall-0.5]) block(W-14,4,4,1.8);
    for(side=[-1,1]) translate([side*(W/2-6),0,0])
        profile(4) offset(r=1.5) offset(delta=-1.5)
            polygon([[-1,wall-1],[-D+8,wall-1],[-D+8,wall+3],[-1,min(H-24,wall+17)]]);
}
module hanger(){

    // Abgerundeter Aufhänger mit verstärktem Ansatz
    profile(arm) offset(r=2.5) offset(delta=-2.5)
        polygon([[-1,0],[-D,0],[-D,rise],[-D+8,rise],[-D+8,8],
                 [-15,8],[-3,20],[-1,20]]);
}
if(kind=="clip") clip();
else difference(){
    union(){
        plate();
        if (span>0) for(x=[-span/2,span/2]) translate([x,0,0]) stops();
        else stops();
        translate([0,-1.5,0]) {
        if (kind=="bin") bin();
        if (kind=="tray") tray();
        if (kind=="cup") pencil();
        if (kind=="rack" || kind=="driver") rack();
        if (kind=="hook") for(sign=[-1,1]) translate([sign*(gap+arm)/2,0,0]) hanger();
        if (kind=="shelf") ledge();
        }
    }
    if (span>0) for(x=[-span/2,span/2]) translate([x,0,0]) socket();
    else socket();
}
