"use strict";
(self.webpackChunkCesc = self.webpackChunkCesc || []).push([
    [592], {
        25866: (M, r, t) => {
            t.d(r, {
                w: () => O
            });
            var d = t(39300),
                g = t(95698),
                h = t(92340),
                e = t(94650),
                c = t(9620),
                l = t(12215),
                s = t(73456),
                u = t(36895);
            const m = function() {
                return {
                    forEPID: !0
                }
            };

            function p(n, i) {
                1 & n && (e.TgZ(0, "button", 13)(1, "div", 14), e._UZ(2, "img", 15), e.qZA(), e.TgZ(3, "span"), e._uU(4, "Name Change/Change of Ownership with EPID"), e._UZ(5, "br"), e.TgZ(6, "span", 16), e._uU(7, "(For GBA area only)"), e.qZA()()()), 2 & n && e.Q6J("state", e.DdM(1, m))
            }

            function b(n, i) {
                1 & n && (e.TgZ(0, "button", 17)(1, "div", 14), e._UZ(2, "img", 18), e.qZA(), e._uU(3, " Load Reduction "), e.qZA())
            }

            function v(n, i) {
                if (1 & n && (e.TgZ(0, "button", 19)(1, "div", 14), e._UZ(2, "img", 15), e.qZA(), e._uU(3), e.qZA()), 2 & n) {
                    const o = e.oxw();
                    e.xp6(3), e.hij(" ", "1" == o.discomId ? "Name Change/Change of Ownership without EPID" : "Name Change/Change of Ownership", " ")
                }
            }

            function f(n, i) {
                1 & n && (e.TgZ(0, "button", 20)(1, "div", 14), e._UZ(2, "img", 21), e.qZA(), e._uU(3, " Tariff Change "), e.qZA())
            }

            function _(n, i) {
                1 & n && (e.TgZ(0, "button", 22)(1, "div", 14), e._UZ(2, "img", 23), e.qZA(), e._uU(3, " Load Enhancement "), e.qZA())
            }

            function x(n, i) {
                1 & n && (e.TgZ(0, "button", 24)(1, "div", 14), e._UZ(2, "img", 25), e.qZA(), e._uU(3, " Normal To Smart Meter "), e.qZA())
            }

            function C(n, i) {
                1 & n && (e.TgZ(0, "button", 26)(1, "div", 14), e._UZ(2, "img", 27), e.qZA(), e._uU(3, " Postpaid To Prepaid/Prepaid To Postpaid "), e.qZA())
            }
            let O = (() => {
                class n {
                    constructor(o, a, P) {
                        this.sharedService = o, this.sevaService = a, this.router = P, this.discomId = ""
                    }
                    ngOnInit() {
                        this.discomId = h.N.discomId, this.sharedService.getEkycResponse().pipe((0, d.h)(o => null !== o), (0, g.q)(1)).subscribe(o => {
                            this.ekycResponse = o, this.eligiblefor = o.sevasindhudata ? .typeOfService, console.log(this.ekycResponse)
                        }), this.SSdata = this.sevaService.getObject(), this.SSdata ? .userId && !0 === this.SSdata ? .isSevaOneRegistered && (this.eligiblefor = this.SSdata ? .typeOfService)
                    }
                }
                return n.\u0275fac = function(o) {
                    return new(o || n)(e.Y36(c.y), e.Y36(l.V), e.Y36(s.F0))
                }, n.\u0275cmp = e.Xpm({
                    type: n,
                    selectors: [
                        ["app-janasnehi-vidhyuth-sevagalu-homepage"]
                    ],
                    decls: 18,
                    vars: 7,
                    consts: [
                        [1, "container", "text-center"],
                        [1, "heading"],
                        [1, "container-fluid", "text-center", "mb-4"],
                        [1, "row"],
                        [1, "col", "mb-32"],
                        [1, "row", "row-cols-2", 2, "gap", "2rem"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/name-change-form", "id", "jvsNameChange", "class", "col boxes", 3, "state", 4, "ngIf"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/jvs-load-reduction-form", "id", "jvsLoadReduc", "class", "col boxes", 4, "ngIf"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/name-change-form", "id", "jvsNameChange", "class", "col boxes", 4, "ngIf"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/jvs-tariff-change-form", "name", "jvsTariffChange", "class", "col boxes", 4, "ngIf"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/jvs-load-enhancement-form", "id", "jvsLoadEnhanc", "class", "col boxes", 4, "ngIf"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/normal-to-smart-meter", "id", "jvsNormalToSmart", "class", "col boxes", 4, "ngIf"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/billing-conversion", "class", "col boxes", "style", "line-height: 1.5rem;", 4, "ngIf"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/name-change-form", "id", "jvsNameChange", 1, "col", "boxes", 3, "state"],
                        [1, "mini-box", 2, "width", "99px", "height", "98px"],
                        ["src", "assets/landing-page-icons/changeName.png", "alt", ""],
                        [2, "font-size", "1rem"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/jvs-load-reduction-form", "id", "jvsLoadReduc", 1, "col", "boxes"],
                        ["src", "assets/landing-page-icons/loadredu.png", "alt", ""],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/name-change-form", "id", "jvsNameChange", 1, "col", "boxes"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/jvs-tariff-change-form", "name", "jvsTariffChange", 1, "col", "boxes"],
                        ["src", "assets/landing-page-icons/tariffChange.png", "alt", ""],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/jvs-load-enhancement-form", "id", "jvsLoadEnhanc", 1, "col", "boxes"],
                        ["src", "assets/landing-page-icons/loadEnh.png", "alt", ""],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/normal-to-smart-meter", "id", "jvsNormalToSmart", 1, "col", "boxes"],
                        ["src", "assets/landing-page-icons/smartMeter.png", "alt", "", 2, "filter", "invert(100%)"],
                        ["routerLink", "/dashboard/consumer-dashboard/janasnehi-vidhyuth-sevagalu/billing-conversion", 1, "col", "boxes", 2, "line-height", "1.5rem"],
                        ["src", "assets/landing-page-icons/prepaid-postpaid.png", "alt", "", 2, "width", "100%", "height", "100%"]
                    ],
                    template: function(o, a) {
                        1 & o && (e.TgZ(0, "div", 0)(1, "h1", 1), e._uU(2, "Dashboard"), e.qZA()(), e.TgZ(3, "div", 2)(4, "div", 3)(5, "div", 4)(6, "div", 0)(7, "div", 5), e.YNc(8, p, 8, 2, "button", 6), e.YNc(9, b, 4, 0, "button", 7), e.YNc(10, v, 4, 1, "button", 8), e.qZA()()(), e.TgZ(11, "div", 4)(12, "div", 0)(13, "div", 5), e.YNc(14, f, 4, 0, "button", 9), e.YNc(15, _, 4, 0, "button", 10), e.YNc(16, x, 4, 0, "button", 11), e.YNc(17, C, 4, 0, "button", 12), e.qZA()()()()()), 2 & o && (e.xp6(8), e.Q6J("ngIf", "1" == a.discomId && ("NAME_CHANGE" == a.eligiblefor || !a.eligiblefor)), e.xp6(1), e.Q6J("ngIf", "LOAD-RDCTN" == a.eligiblefor || !a.eligiblefor), e.xp6(1), e.Q6J("ngIf", "NAME_CHANGE" == a.eligiblefor || !a.eligiblefor), e.xp6(4), e.Q6J("ngIf", "TARIFF_CHANGE" == a.eligiblefor || !a.eligiblefor), e.xp6(1), e.Q6J("ngIf", "LOAD_ENH" == a.eligiblefor || !a.eligiblefor), e.xp6(1), e.Q6J("ngIf", !a.eligiblefor), e.xp6(1), e.Q6J("ngIf", !a.eligiblefor))
                    },
                    dependencies: [s.rH, u.O5],
                    styles: ["[_ngcontent-%COMP%]:root{--second-text-color: #bbbec5;--second-bg-color: #c1efde;font-family:poppins}section[_ngcontent-%COMP%]{display:flex;justify-content:center;margin:1rem 0}.container[_ngcontent-%COMP%]{width:auto}.primary-text[_ngcontent-%COMP%]{color:var(--main-color)}.second-text[_ngcontent-%COMP%]{color:var(--second-text-color)}.primary-bg[_ngcontent-%COMP%]{background-color:var(--main-color)}.secondary-bg[_ngcontent-%COMP%]{background-color:var(--second-bg-color)}.userName-box[_ngcontent-%COMP%]{box-shadow:0 14px 40px #00000035}.heading[_ngcontent-%COMP%]{text-align:left;font-weight:500;font-size:30px;color:#484848;margin-top:2rem}.box[_ngcontent-%COMP%]{border-radius:10px;box-shadow:0 14px 40px #00000035;color:#fff}h6[_ngcontent-%COMP%]{font-size:16px;font-weight:600}.box-content-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(2,1fr);margin-bottom:1.2rem;gap:2rem}.box-content-grid[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{font-size:15px;width:unset}.requestID[_ngcontent-%COMP%]{font-size:20px!important}.color-varMain[_ngcontent-%COMP%]{color:var(--main-color)!important}.boxes[_ngcontent-%COMP%]{display:flex;align-items:center;gap:20%;border:none;width:364px;height:115px;background-color:#fff;border-radius:10px;font-weight:400;font-size:22px;text-align:left}.boxes[_ngcontent-%COMP%]:hover{transform:translateY(-.5rem);transition:.5s;box-shadow:0 14px 40px #00000035}.mini-box[_ngcontent-%COMP%]{background-color:var(--main-color);border-radius:10px;min-width:99px;width:99px;height:98px;display:flex;align-items:center;justify-content:center}.mini-box[_ngcontent-%COMP%]   img[_ngcontent-%COMP%]{width:80%}@media (min-width: 768px){#sidebar-wrapper[_ngcontent-%COMP%]{margin-left:0}#page-content-wrapper[_ngcontent-%COMP%]{min-width:0;width:100%}#wrapper.toggled[_ngcontent-%COMP%]   #sidebar-wrapper[_ngcontent-%COMP%]{margin-left:-15rem}}@media only screen and (max-width: 480px){.mini-box[_ngcontent-%COMP%]{width:80px!important;min-width:0px;height:80px!important}.boxes[_ngcontent-%COMP%]{gap:10%}}.mb-32[_ngcontent-%COMP%]{margin-bottom:32px}"]
                }), n
            })()
        }
    }
]);