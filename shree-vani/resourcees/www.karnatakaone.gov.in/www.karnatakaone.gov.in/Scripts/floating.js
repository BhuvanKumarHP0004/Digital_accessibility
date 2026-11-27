! function(a) {
    a.Package ? Materialize = {} : a.Materialize = {}
}(window),
function(a) {
    a(document).ready(function() {
        function f(b) {
            var c = b.css("font-family"),
                e = b.css("font-size"),
                f = b.css("line-height");
            e && d.css("font-size", e), c && d.css("font-family", c), f && d.css("line-height", f), "off" === b.attr("wrap") && d.css("overflow-wrap", "normal").css("white-space", "pre"), d.text(b.val() + "\n");
            var g = d.html().replace(/\n/g, "<br>");
            d.html(g), b.is(":visible") ? d.css("width", b.width()) : d.css("width", a(window).width() / 2), b.css("height", d.height())
        }
        Materialize.updateTextFields = function() {
            var b = "input[type=text], input[type=password], input[type=email], input[type=url], input[type=tel], input[type=number], input[type=search], textarea";
            a(b).each(function(b, c) {
                a(c).val().length > 0 || c.autofocus || void 0 !== a(this).attr("placeholder") || a(c)[0].validity.badInput === !0 ? a(this).siblings("label").addClass("active") : a(this).siblings("label").removeClass("active")
            })
        };
        var b = "input[type=text], input[type=password], input[type=email], input[type=url], input[type=tel], input[type=number], input[type=search], textarea";
        a(document).on("change", b, function() {
            0 === a(this).val().length && void 0 === a(this).attr("placeholder") || a(this).siblings("label").addClass("active"), validate_field(a(this))
        }), a(document).ready(function() {
            Materialize.updateTextFields()
        }), a(document).on("reset", function(c) {
            var d = a(c.target);
            d.is("form") && (d.find(b).removeClass("valid").removeClass("invalid"), d.find(b).each(function() {
                "" === a(this).attr("value") && a(this).siblings("label").removeClass("active")
            }), d.find("select.initialized").each(function() {
                var a = d.find("option[selected]").text();
                d.siblings("input.select-dropdown").val(a)
            }))
        }), a(document).on("focus", b, function() {
            a(this).siblings("label, .prefix").addClass("active")
        }), a(document).on("blur", b, function() {
            var b = a(this),
                c = ".prefix";
            0 === b.val().length && b[0].validity.badInput !== !0 && void 0 === b.attr("placeholder") && (c += ", label"), b.siblings(c).removeClass("active"), validate_field(b)
        }), window.validate_field = function(a) {
            var b = void 0 !== a.attr("length"),
                c = parseInt(a.attr("length")),
                d = a.val().length;
            0 === a.val().length && a[0].validity.badInput === !1 ? a.hasClass("form-control") && (a.removeClass("valid"), a.removeClass("invalid")) : a.hasClass("form-control") && (a.is(":valid") && b && d <= c || a.is(":valid") && !b ? (a.removeClass("invalid"), a.addClass("valid")) : (a.removeClass("valid"), a.addClass("invalid")))
        };
        var c = "input[type=radio], input[type=checkbox]";
        a(document).on("keyup.radio", c, function(b) {
            if (9 === b.which) {
                a(this).addClass("tabbed");
                var c = a(this);
                return void c.one("blur", function(b) {
                    a(this).removeClass("tabbed")
                })
            }
        });
        var d = a(".hiddendiv").first();
        d.length || (d = a('<div class="hiddendiv common"></div>'), a("body").append(d));
        var e = ".materialize-textarea";
        a(e).each(function() {
            var b = a(this);
            b.val().length && f(b)
        }), a("body").on("keyup keydown autoresize", e, function() {
            f(a(this))
        }), a(document).on("change", '.file-field input[type="file"]', function() {
            for (var b = a(this).closest(".file-field"), c = b.find("input.file-path"), d = a(this)[0].files, e = [], f = 0; f < d.length; f++) e.push(d[f].name);
            c.val(e.join(", ")), c.trigger("change")
        });
        var i, g = "input[type=range]",
            h = !1;
        a(g).each(function() {
            var b = a('<span class="thumb"><span class="value"></span></span>');
            a(this).after(b)
        });
        var j = ".range-field";
        a(document).on("change", g, function(b) {
            var c = a(this).siblings(".thumb");
            c.find(".value").html(a(this).val())
        }), a(document).on("input mousedown touchstart", g, function(b) {
            var c = a(this).siblings(".thumb"),
                d = a(this).outerWidth();
            c.length <= 0 && (c = a('<span class="thumb"><span class="value"></span></span>'), a(this).after(c)), c.find(".value").html(a(this).val()), h = !0, a(this).addClass("active"), c.hasClass("active") || c.velocity({
                height: "30px",
                width: "30px",
                top: "-20px",
                marginLeft: "-15px"
            }, {
                duration: 300,
                easing: "easeOutExpo"
            }), "input" !== b.type && (i = void 0 === b.pageX || null === b.pageX ? b.originalEvent.touches[0].pageX - a(this).offset().left : b.pageX - a(this).offset().left, i < 0 ? i = 0 : i > d && (i = d), c.addClass("active").css("left", i)), c.find(".value").html(a(this).val())
        }), a(document).on("mouseup touchend", j, function() {
            h = !1, a(this).removeClass("active")
        }), a(document).on("mousemove touchmove", j, function(b) {
            var d, c = a(this).children(".thumb");
            if (h) {
                c.hasClass("active") || c.velocity({
                    height: "30px",
                    width: "30px",
                    top: "-20px",
                    marginLeft: "-15px"
                }, {
                    duration: 300,
                    easing: "easeOutExpo"
                }), d = void 0 === b.pageX || null === b.pageX ? b.originalEvent.touches[0].pageX - a(this).offset().left : b.pageX - a(this).offset().left;
                var e = a(this).outerWidth();
                d < 0 ? d = 0 : d > e && (d = e), c.addClass("active").css("left", d), c.find(".value").html(c.siblings(g).val())
            }
        }), a(document).on("mouseout touchleave", j, function() {
            if (!h) {
                var b = a(this).children(".thumb");
                b.hasClass("active") && b.velocity({
                    height: "0",
                    width: "0",
                    top: "10px",
                    marginLeft: "-6px"
                }, {
                    duration: 100
                }), b.removeClass("active")
            }
        }), a.fn.autocomplete = function(b) {
            var c = {
                data: {}
            };
            return b = a.extend(c, b), this.each(function() {
                var c = a(this),
                    d = b.data,
                    e = c.closest(".form-group");
                if (!a.isEmptyObject(d)) {
                    var f = a('<ul class="autocomplete-content dropdown-content"></ul>');
                    e.length ? e.append(f) : c.after(f);
                    var g = function(a, b) {
                        var c = b.find("img"),
                            d = b.text().toLowerCase().indexOf("" + a.toLowerCase()),
                            e = d + a.length - 1,
                            f = b.text().slice(0, d),
                            g = b.text().slice(d, e + 1),
                            h = b.text().slice(e + 1);
                        b.html("<span>" + f + "<span class='highlight'>" + g + "</span>" + h + "</span>"), c.length && b.prepend(c)
                    };
                    c.on("keyup", function(b) {
                        if (13 === b.which) return void f.find("li").first().click();
                        var e = c.val().toLowerCase();
                        if (f.empty(), "" !== e)
                            for (var h in d)
                                if (d.hasOwnProperty(h) && h.toLowerCase().indexOf(e) !== -1 && h.toLowerCase() !== e) {
                                    var i = a("<li></li>");
                                    d[h] ? i.append('<img src="' + d[h] + '" class="right circle"><span>' + h + "</span>") : i.append("<span>" + h + "</span>"), f.append(i), g(e, i)
                                }
                    }), f.on("click", "li", function() {
                        c.val(a(this).text().trim()), c.trigger("change"), f.empty()
                    })
                }
            })
        }
    }), a.fn.material_select = function(b) {
        function c(a, b, c) {
            var e = a.indexOf(b),
                f = e === -1;
            return f ? a.push(b) : a.splice(e, 1), c.siblings("ul.dropdown-content").find("li").eq(b).toggleClass("active"), c.find("option").eq(b).prop("selected", f), d(a, c), f
        }

        function d(a, b) {
            for (var c = "", d = 0, e = a.length; d < e; d++) {
                var f = b.find("option").eq(a[d]).text();
                c += 0 === d ? f : ", " + f
            }
            "" === c && (c = b.find("option:disabled").eq(0).text()), b.siblings("input.select-dropdown").val(c)
        }
        a(this).each(function() {
            var d = a(this);
            if (!d.hasClass("browser-default")) {
                var e = !!d.attr("multiple"),
                    f = d.data("select-id");
                if (f && (d.parent().find("span.caret").remove(), d.parent().find("input").remove(), d.unwrap(), a("ul#select-options-" + f).remove()), "destroy" === b) return void d.data("select-id", null).removeClass("initialized");
                var g = Materialize.guid();
                d.data("select-id", g);
                var h = a('<div class="select-wrapper"></div>');
                h.addClass(d.attr("class"));
                var i = a('<ul id="select-options-' + g + '" class="dropdown-content select-dropdown ' + (e ? "multiple-select-dropdown" : "") + '"></ul>'),
                    j = d.children("option, optgroup"),
                    k = [],
                    l = !1,
                    m = d.find("option:selected").html() || d.find("option:first").html() || "",
                    n = function(b, c, d) {
                        var e = c.is(":disabled") ? "disabled " : "",
                            f = "optgroup-option" === d ? "optgroup-option " : "",
                            g = c.data("icon"),
                            h = c.attr("class");
                        if (g) {
                            var j = "";
                            return h && (j = ' class="' + h + '"'), "multiple" === d ? i.append(a('<li class="' + e + '"><img alt="" src="' + g + '"' + j + '><span><input type="checkbox"' + e + "/><label></label>" + c.html() + "</span></li>")) : i.append(a('<li class="' + e + f + '"><img alt="" src="' + g + '"' + j + "><span>" + c.html() + "</span></li>")), !0
                        }
                        "multiple" === d ? i.append(a('<li class="' + e + '"><span><input type="checkbox"' + e + "/><label></label>" + c.html() + "</span></li>")) : i.append(a('<li class="' + e + f + '"><span>' + c.html() + "</span></li>"))
                    };
                j.length && j.each(function() {
                    if (a(this).is("option")) e ? n(d, a(this), "multiple") : n(d, a(this));
                    else if (a(this).is("optgroup")) {
                        var b = a(this).children("option");
                        i.append(a('<li class="optgroup"><span>' + a(this).attr("label") + "</span></li>")), b.each(function() {
                            n(d, a(this), "optgroup-option")
                        })
                    }
                }), i.find("li:not(.optgroup)").each(function(f) {
                    a(this).click(function(g) {
                        if (!a(this).hasClass("disabled") && !a(this).hasClass("optgroup")) {
                            var h = !0;
                            e ? (a('input[type="checkbox"]', this).prop("checked", function(a, b) {
                                return !b
                            }), h = c(k, a(this).index(), d), q.trigger("focus")) : (i.find("li").removeClass("active"), a(this).toggleClass("active"), q.val(a(this).text())), r(i, a(this)), d.find("option").eq(f).prop("selected", h), d.trigger("change"), "undefined" != typeof b && b()
                        }
                        g.stopPropagation()
                    })
                }), d.wrap(h);
                var o = a('<span class="caret">&#9660;</span>');
                d.is(":disabled") && o.addClass("disabled");
                var p = m.replace(/"/g, "&quot;"),
                    q = a('<input type="text" class="select-dropdown" readonly="true" ' + (d.is(":disabled") ? "disabled" : "") + ' data-activates="select-options-' + g + '" value="' + p + '"/>');
                d.before(q), q.before(o), q.after(i), d.is(":disabled") || q.dropdown({
                    hover: !1,
                    closeOnClick: !1
                }), d.attr("tabindex") && a(q[0]).attr("tabindex", d.attr("tabindex")), d.addClass("initialized"), q.on({
                    focus: function() {
                        if (a("ul.select-dropdown").not(i[0]).is(":visible") && a("input.select-dropdown").trigger("close"), !i.is(":visible")) {
                            a(this).trigger("open", ["focus"]);
                            var b = a(this).val(),
                                c = i.find("li").filter(function() {
                                    return a(this).text().toLowerCase() === b.toLowerCase()
                                })[0];
                            r(i, c)
                        }
                    },
                    click: function(a) {
                        a.stopPropagation()
                    }
                }), q.on("blur", function() {
                    e || a(this).trigger("close"), i.find("li.selected").removeClass("selected")
                }), i.hover(function() {
                    l = !0
                }, function() {
                    l = !1
                }), a(window).on({
                    click: function() {
                        e && (l || q.trigger("close"))
                    }
                }), e && d.find("option:selected:not(:disabled)").each(function() {
                    var b = a(this).index();
                    c(k, b, d), i.find("li").eq(b).find(":checkbox").prop("checked", !0)
                });
                var r = function(b, c) {
                        if (c) {
                            b.find("li.selected").removeClass("selected");
                            var d = a(c);
                            d.addClass("selected"), i.scrollTo(d)
                        }
                    },
                    s = [],
                    t = function(b) {
                        if (9 == b.which) return void q.trigger("close");
                        if (40 == b.which && !i.is(":visible")) return void q.trigger("open");
                        if (13 != b.which || i.is(":visible")) {
                            b.preventDefault();
                            var c = String.fromCharCode(b.which).toLowerCase(),
                                d = [9, 13, 27, 38, 40];
                            if (c && d.indexOf(b.which) === -1) {
                                s.push(c);
                                var f = s.join(""),
                                    g = i.find("li").filter(function() {
                                        return 0 === a(this).text().toLowerCase().indexOf(f)
                                    })[0];
                                g && r(i, g)
                            }
                            if (13 == b.which) {
                                var h = i.find("li.selected:not(.disabled)")[0];
                                h && (a(h).trigger("click"), e || q.trigger("close"))
                            }
                            40 == b.which && (g = i.find("li.selected").length ? i.find("li.selected").next("li:not(.disabled)")[0] : i.find("li:not(.disabled)")[0], r(i, g)), 27 == b.which && q.trigger("close"), 38 == b.which && (g = i.find("li.selected").prev("li:not(.disabled)")[0], g && r(i, g)), setTimeout(function() {
                                s = []
                            }, 1e3)
                        }
                    };
                q.on("keydown", t)
            }
        })
    }
}(jQuery);