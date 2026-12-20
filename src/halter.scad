// Rasterwerk · Maße in mm. X rechts, -Y nach vorn, Z nach oben.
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
module tab() {
    // Sitz am unteren Schlitzbogen. Einführhöhe durch Rechteck im Langloch begrenzt.
    tabW = slotW-2*sidePlay;
    seat = (slotH-slotW)/2+sqrt(pow(slotW/2,2)-pow(tabW/2,2));
    stem = min(5.4,seat-0.65);
    drop = min(5.5,seat-0.65);
    gap = boardT+backPlay;
    lip = 3.0;
    translate([0,0,H-anchor-seat])
    profile(tabW)
        polygon([[-1,0],[gap,0],[gap,-drop+0.65],[gap+0.65,-drop],
                 [gap+lip-0.8,-drop],[gap+lip,-drop+0.8],[gap+lip,stem-0.8],
                 [gap+lip-0.8,stem],[-1,stem]]);
}
module plate(backT=back) {
    // Kanten der Rückenplatte
    translate([0,0,H/2]) rotate([90,0,0]) linear_extrude(backT)
        offset(r=4) square([W-8,H-8],center=true);
}
module bin() {
    difference() {
        block(W,D,H,8);
        translate([0,-wall,wall]) block(W-2*wall,D-2*wall,H,8-wall);
    }
    if (count>1)
        for(i=[1:count-1]) translate([-W/2+i*W/count-wall/2,-D+wall-eps,wall-eps])
            cube([wall,D-2*wall+2*eps,H-wall-3]);
}
module tray() {
    plate(wall+0.4);
    difference(){
        block(W,D,rim,7);
        translate([0,-wall,wall]) block(W-2*wall,D-2*wall,rim,7-wall);
    }
}
module cup(){
    // Steg bis zur runden Becherwand, ebener Rücken
    flat = min(W-8, max(32,span+14));
    translate([-flat/2,-W*0.30,0]) cube([flat,W*0.30,H]);
    translate([0,-W/2-3,0]) cylinder(d=W,h=H,$fn=80);
}
module pencil(){
    difference(){
        cup();
        translate([0,-W/2-3,wall]) cylinder(d=W-2*wall,h=H,$fn=80);
    }
}
module rack(){
    plate();
    difference(){
        block(W,D,shelf,5);
        for(i=[0:count-1])
            translate([(i-(count-1)/2)*(hole+bridge),-D/2-2,-1])
                cylinder(d=hole,h=shelf+2);
    }
}
module hanger(){
    plate();
    // Abgerundeter Aufhänger mit verstärktem Ansatz
    profile(arm) offset(r=2.5) offset(delta=-2.5)
        polygon([[-2,0],[-D,0],[-D,rise],[-D+8,rise],[-D+8,8],
                 [-15,8],[-3,20],[-2,20]]);
}
union(){
    if (kind=="bin") bin();
    if (kind=="tray") tray();
    if (kind=="cup") pencil();
    if (kind=="rack") rack();
    if (kind=="hook") hanger();
    if (kind=="test") plate();
    if (span>0) for(x=[-span/2,span/2]) translate([x,0,0]) tab();
    else tab();
}
