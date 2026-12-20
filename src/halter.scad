// SKÅDIS Planner · Maße in mm. X rechts, -Y nach vorn, Z nach oben.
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
    translate([-bar/2,neck,0]) cube([bar,3,t]);
    translate([-9.5,-3,0]) cube([19,3,t]);
    translate([-7,-10,0]) cube([14,8,t]);
    translate([0,-1,t/2]) rotate([-90,0,0]) rotate([0,0,22.5]) cylinder(d=dia,h=neck+2,$fn=8);
}
module socket(){
    translate([0,1,H-anchor]) rotate([90,0,0]) linear_extrude(back+2)
        hull() for(z=[-1,1]) translate([0,z*(slotH-slotW)/2]) circle(d=slotW+0.5);
}
module plate(backT=back) {
    // Kanten der Rückenplatte
    translate([0,0,H/2]) rotate([90,0,0]) linear_extrude(backT)
        offset(r=3.25) square([W-6.5,H-6.5],center=true);
}
module bin() {
    difference() {
        block(W,D,H-28,8);
        translate([0,-wall,wall]) block(W-2*wall,D-2*wall,H,8-wall);
    }
    if (count>1)
        for(i=[1:count-1]) translate([-W/2+i*W/count-wall/2,-D+wall-eps,wall-eps])
            cube([wall,D-2*wall+2*eps,H-wall-30]);
}
module tray() {
    if (count>1)
        for(i=[1:count-1]) translate([-W/2+i*W/count-wall/2,-D+wall-eps,wall-eps])
            cube([wall,D-2*wall+2*eps,rim-wall-1]);

    difference(){
        block(W,D,rim,7);
        translate([0,-wall,wall]) block(W-2*wall,D-2*wall,rim,7-wall);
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
        translate([0,-W/2-3,wall]) cylinder(d=W-2*wall,h=H,$fn=80);
    }
}
module rack(){

    difference(){
        block(W,D,shelf,5);
        for(i=[0:count-1])
            translate([(i-(count-1)/2)*(hole+bridge),-D/2-2,-1])
                cylinder(d=hole,h=shelf+2);
    }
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
        translate([0,-1.5,0]) {
        if (kind=="bin") bin();
        if (kind=="tray") tray();
        if (kind=="cup") pencil();
        if (kind=="rack" || kind=="driver") rack();
        if (kind=="hook") for(sign=[-1,1]) translate([sign*(gap+arm)/2,0,0]) hanger();
        if (kind=="shelf") block(W,D,wall);
        }
    }
    if (span>0) for(x=[-span/2,span/2]) translate([x,0,0]) socket();
    else socket();
}
