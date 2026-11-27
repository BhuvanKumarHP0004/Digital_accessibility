$(document).ready(function() {
    $(".toggle15").click(function() {
        // toggle the current foo
        const $fooParent = $(this).closest('.card15').toggleClass("active")
        // remove from any other foo
        $('.card15').not($fooParent).removeClass('active')
    });

    // Show more text option 
    var showChar = 80; // How many characters are shown by default
    var ellipsestext = "...";
    var moretext = "Read more";
    var lesstext = "Read less";

    //Cut content based on showChar length
    if ($(".toggle-text").length) {
        $(".toggle-text").each(function() {

            var content = $(this).html();
            console.log(content);

            if (content.length > showChar) {

                var contentExcert = content.substr(0, showChar);
                var contentRest = content.substr(showChar, content.length - showChar);
                var html = contentExcert + '<span class="toggle-text-ellipses rc">' + ellipsestext + ' </span> <span class="toggle-text-content"><span>' + contentRest + '</span><a href="javascript:;" class="toggle-text-link">' + moretext + '</a></span>';

                $(this).html(html);
            }
        });
    }


    //Toggle content when click on read more link
    $(".toggle-text-link").click(function() {
        if ($(this).hasClass("less")) {
            $(this).removeClass("less");
            $(this).html(moretext);
        } else {
            $(this).addClass("less");
            $(this).html(lesstext);
        }
        $(this).parent().prev().toggle();
        $(this).prev().toggle();
        return false;
    });

});



/*Size is  set in pixels... supports being written as: '250px' */
var magnifierSize = 150;

/*How many times magnification of image on page.*/
var magnification = 4;

function magnifier() {

    this.magnifyImg = function(ptr, magnification, magnifierSize) {
        var $pointer;
        if (typeof ptr == "string") {
            $pointer = $(ptr);
        } else if (typeof ptr == "object") {
            $pointer = ptr;
        }

        if (!($pointer.is('.magnifiedImg'))) {

            return false;
        }

        magnification = +(magnification);

        $pointer.hover(function() {
            $(this).css('cursor', 'none');
            $('.magnify').show();
            //Setting some variables for later use
            var width = $(this).width();
            var height = $(this).height();
            var src = $(this).attr('src');
            var imagePos = $(this).offset();
            var image = $(this);

            if (magnifierSize == undefined) {
                magnifierSize = '150px';
            }

            $('.magnify').css({
                'background-size': width * magnification + 'px ' + height * magnification + "px",
                'background-image': 'url("' + src + '")',
                'width': magnifierSize,
                'height': magnifierSize
            });

            //Setting a few more...
            var magnifyOffset = +($('.magnify').width() / 2);
            var rightSide = +(imagePos.left + $(this).width());
            var bottomSide = +(imagePos.top + $(this).height());

            $(document).mousemove(function(e) {
                if (e.pageX < +(imagePos.left - magnifyOffset / 6) || e.pageX > +(rightSide + magnifyOffset / 6) || e.pageY < +(imagePos.top - magnifyOffset / 6) || e.pageY > +(bottomSide + magnifyOffset / 6)) {
                    $('.magnify').hide();
                    $(document).unbind('mousemove');
                }
                var backgroundPos = "" - ((e.pageX - imagePos.left) * magnification - magnifyOffset) + "px " + -((e.pageY - imagePos.top) * magnification - magnifyOffset) + "px";
                $('.magnify').css({
                    'left': e.pageX - magnifyOffset,
                    'top': e.pageY - magnifyOffset,
                    'background-position': backgroundPos
                });
            });
        }, function() {

        });
    };

    this.init = function() {
        $('body').prepend('<div class="magnify"></div>');
    }

    return this.init();
}

var magnify = new magnifier();
magnify.magnifyImg('.magnifiedImg', magnification, magnifierSize);












$(".pn-ProductNav_Link").click(function() {
    $(".pn-ProductNav_Link").removeClass(".activet");
    this.addClass(".activet");
});

$('.clickable').on('click', function(e) {
    console.log(e);
    $('g').removeClass('activem');
    $(this).addClass('activem');
});







jQuery(document).ready(function($) {
    "use strict";
    $('#customers-testimonials').owlCarousel({
        loop: true,
        center: true,
        items: 3,
        margin: 30,
        autoplay: true,
        dots: true,
        nav: true,
        autoplayTimeout: 8500,
        smartSpeed: 450,
        navText: ['<i class="fa fa-angle-left"></i>', '<i class="fa fa-angle-right"></i>'],
        responsive: {
            0: {
                items: 1
            },
            768: {
                items: 2
            },
            1170: {
                items: 3
            }
        }
    });



    $('.carousel').carousel({
        pause: "false"
    });





});



(function($) {
    'use strict';

    jQuery(document).on('ready', function() {



        /* 1. PRELOADER JS */

        $(window).on('load', function() {
            $('.loadscreen').fadeOut();
            $('.preloader').delay(350).fadeOut('slow');
        });



        /* 2. JQUERY STICKY MENU */

        $(".sticky-menu").sticky({
            topSpacing: 0
        });

        $('nav#dropdown').meanmenu({
            meanMenuContainer: '.mobile-menu-area',
            meanScreenWidth: "767"
        });


        /* 3. MENU JS */

        $('.mainmenu-area ul.navbar-nav li a').on('click', function(e) {
            var anchor = $(this);
            $('html, body').stop().animate({
                scrollTop: $(anchor.attr('href')).offset().top - 50
            }, 1500);
            e.preventDefault();
        });


        $(window).on('scroll', function() {
            if ($(this).scrollTop() > 100) {
                $('.mainmenu-area').addClass('menu-animation');
                $('.header-3 .logo-area').addClass('menu-animation');
                $('.header-4 .logo-area').addClass('menu-animation');
            } else {
                $('.mainmenu-area').removeClass('menu-animation');
                $('.header-3 .logo-area').removeClass('menu-animation');
                $('.header-4 .logo-area').removeClass('menu-animation');
            }
        });



        /* 4. START SLIDER JS */
        $('.carousel').carousel({
            interval: 5000,
            pause: 'false',
            autoPlay: 'true',
            autoPlayHoverPause: 'false',

        });





        /* 4. START TESTIMONIAL SLIDER */

        $('.client-testimonial').owlCarousel({
            autoPlay: false, //Set AutoPlay to 3 seconds
            items: 2,
            itemsDesktop: [1199, 2],
            itemsDesktopSmall: [979, 2],
            itemsTablet: [768, 1],
            pagination: true

        });

        /* 5. WHY CHOSE US SLIDER */

        $('.why-c-sldier').owlCarousel({
            autoPlay: false, //Set AutoPlay to 3 seconds
            items: 1,
            itemsDesktop: [1199, 1],
            itemsDesktopSmall: [979, 1],
            itemsTablet: [768, 1],
            pagination: true

        });


        /* 5. START CLIENT LOGO */

        $('.client').owlCarousel({
            autoPlay: true, //Set AutoPlay to 3 seconds
            items: 2,
            itemsDesktop: [1199, 3],
            itemsDesktopSmall: [979, 3],
            pagination: false
        });


        /* 5. START IMAGESLIDER */

        $('.imageslider').owlCarousel({
            autoPlay: true, //Set AutoPlay to 3 seconds
            items: 1,
            itemsDesktop: [1199, 1],
            itemsDesktopSmall: [979, 1],
            pagination: true
        });



        /* 6. START BLOG SLIDER  */

        $('.blog-slider').owlCarousel({
            autoPlay: false, //Set AutoPlay to 3 seconds
            items: 3,
            itemsDesktop: [1199, 3],
            itemsDesktopSmall: [979, 2],
            itemsTablet: [768, 1],
            pagination: true
        });



        /* 7. START TEAM SLIDER  */

        $('.team-slider').owlCarousel({
            autoPlay: false, //Set AutoPlay to 3 seconds
            items: 3,
            itemsDesktop: [1199, 3],
            itemsDesktopSmall: [979, 2],
            itemsTablet: [768, 1],
            pagination: true
        });




        /* 8. START COUNTDOWN JS */

        $('.counter-section').on('inview', function(event, visible, visiblePartX, visiblePartY) {
            if (visible) {
                $(this).find('.timer').each(function() {
                    var $this = $(this);
                    $({
                        Counter: 0
                    }).animate({
                        Counter: $this.text()
                    }, {
                        duration: 2000,
                        easing: 'swing',
                        step: function() {
                            $this.text(Math.ceil(this.Counter));
                        }
                    });
                });
                $(this).unbind('inview');
            }
        });


        /* 9. SECTIONS BACKGROUNDS */

        var pageSection = $("div,section");
        pageSection.each(function(indx) {

            if ($(this).attr("data-background")) {
                $(this).css("background-image", "url(" + $(this).data("background") + ")");
            }
        });



        /* 10. START ELEVATEZOOM JS */

        $('#zoom_01').elevateZoom({
            scrollZoom: true,
            cursor: "crosshair",
            zoomWindowFadeIn: 500,
            zoomWindowFadeOut: 750
        });



        /* 11. TOUCHSPIN */

        $("input[name='demo_vertical']").TouchSpin({
            verticalbuttons: true
        });



        /* 12. ACCORDION JS  */

        var selectIds = $('#panel1,#panel2,#panel3');
        $(function($) {
            selectIds.on('show.bs.collapse hidden.bs.collapse', function() {
                $(this).prev().find('.fa').toggleClass('fa-plus fa-minus');
            })
        });




    });




    /* 13. START MIXITUP JS */

    $('.portfoli-items').mixItUp();



    /* 14. START  VENOBOX JS */

    $('.venobox').venobox({
        numeratio: true,
        titleattr: 'data-title',
        titlePosition: 'bottom',
        spinner: 'wave',
        infinigall: true
    });


    /* 15. START WOW ANIMATION JS */

    new WOW().init();



})(jQuery);

// sup Js
// Footer Slider
$('.multi-item-carousel').carousel({
    interval: false
});




$('.multi-item-carousel .item').each(function() {
    var next = $(this).next();
    if (!next.length) {
        next = $(this).siblings(':first');
    }
    next.children(':first-child').clone().appendTo($(this));

    if (next.next().length > 0) {
        next.next().children(':first-child').clone().appendTo($(this));
    } else {
        $(this).siblings(':first').children(':first-child').clone().appendTo($(this));
    }
});




$(function() {
    var Accordion = function(el, multiple) {
        this.el = el || {};
        this.multiple = multiple || false;

        // Variables privadas
        var links = this.el.find('.link');
        // Evento
        links.on('click', {
            el: this.el,
            multiple: this.multiple
        }, this.dropdown)
    }

    Accordion.prototype.dropdown = function(e) {
        var $el = e.data.el;
        $this = $(this),
            $next = $this.next();

        $next.slideToggle();
        $this.parent().toggleClass('open');

        if (!e.data.multiple) {
            $el.find('.submenu').not($next).slideUp().parent().removeClass('open');
        };
    }

    var accordion = new Accordion($('#accordion'), false);
});



// Font Size up and down(sup)
function getSize() {
    size = $("h1,a,h2,h3,h4,h5,h6,p,pre").css("font-size");
    size = parseInt(size, 10);
    $("#font-size").text(size);
}

//get inital font size
getSize();

$("#up").on("click", function() {

    // parse font size, if less than 50 increase font size
    if ((size + 2) <= 25) {
        $("h1,a,h2,h3,h4,h5,h6,p,pre").css("font-size", "+=2");
        $("#font-size").text(size += 2);
    }
});

$("#down").on("click", function() {
    if ((size - 2) >= 14) {
        $("h1,a,h2,h3,h4,h5,h6,p,pre").css("font-size", "-=2");
        $("#font-size").text(size -= 2);
    }
});
//End font size

// blindness color

function White() {
    $("h2,p,span,li").css("background-color", "inherent");
}

function Black() {
    $("h2,p,span,a,section,li,h1,h2,h3,h4,h5,h6,marquee,nav,header,button,#up,#down,.font_access,div,.AOS-1,body,navbar,.whitebg,td,th").css("background-color", "black");
    $("h2,p,span,a,div,section,li,h1,h2,h3,h4,h5,h6,marquee,nav,header,#up,#down,a").css("color", "yellow");
    $(".AOS-1").css("background-color", "#2a2a2a");
    $(".whitebg,.navbar-brand,.fa-download").css("background-color", "#fff");
    $(".w").css("background-color", "#fff");
    $(".w,.sblack").css("color", "#000");
    $(".close,.fa-arrow-circle-o-up").css("color", "#fff");
    $(".close").css("opacity", "1");

}


function showpopup(labhead, dc, zp, sp, cp, dcl, zpl, spl, cpl) {
    // alert(x);
    document.getElementById('lblheadere').innerText = labhead;
    document.getElementById('dcl').innerText = dcl;
    document.getElementById('dc').setAttribute("href", dc);
    document.getElementById('zpl').innerText = zpl;
    document.getElementById('zp').setAttribute("href", zp);
    document.getElementById('spl').innerText = spl;
    document.getElementById('sp').setAttribute("href", sp);
    document.getElementById('cpl').innerText = cpl;
    document.getElementById('cp').setAttribute("href", cp);


    //style





    if (dcl == "") {
        document.getElementById('dcl').style.background = "#fff";
    } else {

        document.getElementById('dcl').style.background = "#eaeaea";
    }
    if (zpl == "") {
        document.getElementById('zpl').style.background = "#fff";
    } else {

        document.getElementById('zpl').style.background = "#eaeaea";
    }
    if (spl == "") {
        document.getElementById('spl').style.background = "#fff";
    } else {

        document.getElementById('spl').style.background = "#eaeaea";
    }
    if (cpl == "") {
        document.getElementById('cpl').style.background = "#fff";
    } else {

        document.getElementById('cpl').style.background = "#eaeaea";
    }

}

//  document.getElementById("dcl").onmouseover = function() {
//     this.style.background = "#3da0da";
// }
// document.getElementById("dcl").onmouseout = function() {
//     this.style.background = "#eaeaea";
// }
// document.getElementById("zpl").onmouseover = function() {
//     this.style.background = "#3da0da";
// }
// document.getElementById("zpl").onmouseout = function() {
//     this.style.background = "#eaeaea";
// }
// document.getElementById("spl").onmouseover = function() {
//     this.style.background = "#3da0da";}
//     document.getElementById("spl").onmouseout = function() {
//     this.style.background = "#eaeaea";
// }
//     document.getElementById("cpl").onmouseover = function() {
//     this.style.background = "#3da0da";}
//     document.getElementById("cpl").onmouseout = function() {
//     this.style.background = "#eaeaea";
// }

function kshowpopup(klabhead, kdc, kzp, ksp, kcp, kdcl, kzpl, kspl, kcpl) {
    // alert(klabhead);
    document.getElementById('klblheadere').innerText = klabhead;
    document.getElementById('kdcl').innerText = kdcl;
    document.getElementById('kdc').setAttribute("href", kdc);
    document.getElementById('kzpl').innerText = kzpl;
    document.getElementById('kzp').setAttribute("href", kzp);
    document.getElementById('kspl').innerText = kspl;
    document.getElementById('ksp').setAttribute("href", ksp);
    document.getElementById('kcpl').innerText = kcpl;
    document.getElementById('kcp').setAttribute("href", kcp);
    // jQuery("#kdivmodal").modal('show');

    if (kdcl == "") {
        document.getElementById('kdcl').style.background = "#fff";
    } else {

        document.getElementById('kdcl').style.background = "#eaeaea";
    }
    if (kzpl == "") {
        document.getElementById('kzpl').style.background = "#fff";
    } else {

        document.getElementById('kzpl').style.background = "#eaeaea";
    }
    if (kspl == "") {
        document.getElementById('kspl').style.background = "#fff";
    } else {

        document.getElementById('kspl').style.background = "#eaeaea";
    }
    if (kcpl == "") {
        document.getElementById('kcpl').style.background = "#fff";
    } else {

        document.getElementById('kcpl').style.background = "#eaeaea";
    }








}




$(document).ready(function() {
    $('.customer-logos').slick({
        slidesToShow: 2,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 1500,
        arrows: false,
        dots: false,
        pauseOnHover: false,
        responsive: [{
                breakpoint: 768,
                settings: {
                    slidesToShow: 3
                }
            }, {
                breakpoint: 520,
                settings: {
                    slidesToShow: 2
                }
            },

        ]
    });
});

jQuery.fn.liScroll = function(settings) {
    settings = jQuery.extend({
        travelocity: 0.03
    }, settings);
    return this.each(function() {
        var $strip = jQuery(this);
        $strip.addClass("newsticker")
        var stripHeight = 1;
        $strip.find("li").each(function(i) {
            stripHeight += jQuery(this, i).outerHeight(true); // thanks to Michael Haszprunar and Fabien Volpi
        });
        var $mask = $strip.wrap("<div class='mask'></div>");
        var $tickercontainer = $strip.parent().wrap("<div class='tickercontainer'></div>");
        var containerHeight = $strip.parent().parent().height(); //a.k.a. 'mask' width   
        $strip.height(stripHeight);
        var totalTravel = stripHeight;
        var defTiming = totalTravel / settings.travelocity; // thanks to Scott Waye     
        function scrollnews(spazio, tempo) {
            $strip.animate({
                top: '-=' + spazio
            }, tempo, "linear", function() {
                $strip.css("top", containerHeight);
                scrollnews(totalTravel, defTiming);
            });
        }
        scrollnews(totalTravel, defTiming);
        $strip.hover(function() {
                jQuery(this).stop();
            },
            function() {
                var offset = jQuery(this).offset();
                var residualSpace = offset.top + stripHeight;
                var residualTime = residualSpace / settings.travelocity;
                scrollnews(residualSpace, residualTime);
            });
    });
};

$(function() {
    $("ul#ticker01").liScroll();
});


// marqee


//siddu start
jQuery.fn.liScroll = function(settings) {
    settings = jQuery.extend({
        travelocity: 0.03
    }, settings);
    return this.each(function() {
        var $strip = jQuery(this);
        $strip.addClass("newsticker")
        var stripHeight = 1;
        $strip.find("li").each(function(i) {
            stripHeight += jQuery(this, i).outerHeight(true); // thanks to Michael Haszprunar and Fabien Volpi
        });
        var $mask = $strip.wrap("<div class='mask'></div>");
        var $tickercontainer = $strip.parent().wrap("<div class='tickercontainer'></div>");
        var containerHeight = $strip.parent().parent().height(); //a.k.a. 'mask' width   
        $strip.height(stripHeight);
        var totalTravel = stripHeight;
        var defTiming = totalTravel / settings.travelocity; // thanks to Scott Waye     
        function scrollnews(spazio, tempo) {
            $strip.animate({
                top: '-=' + spazio
            }, tempo, "linear", function() {
                $strip.css("top", containerHeight);
                scrollnews(totalTravel, defTiming);
            });
        }
        scrollnews(totalTravel, defTiming);
        $strip.hover(function() {
                jQuery(this).stop();
            },
            function() {
                var offset = jQuery(this).offset();
                var residualSpace = offset.top + stripHeight;
                var residualTime = residualSpace / settings.travelocity;
                scrollnews(residualSpace, residualTime);
            });
    });
};

$(function() {
    $("ul#ticker01").liScroll();
});

//siddu end


//map

$("g").on('click', function() {

    var hello = $(this).attr('data-id');
    sessionStorage.setItem("selectedDistrict", hello);
    $('.hideDivs').hide();
    $('#' + hello).show();
});


$("g").click(function() {
    $("div:first").addClass("map30");
});
//map end


$(".table-text").addClass("table table-bordered table-striped table-responsive ");





//department content tabs script 1/20/2020



$(function() {

    $.each($(".print-tab .print-tab-menu > li"), function(index, value) {
        var menu = $(value).data('tab-menu');
        var tabID = $(value).parent().parent().data('tab-id');
        var hash = window.location.hash.split("#").join('');

        if (hash.length > 0) {

            if (menu == hash) {
                $('.print-tab[data-tab-id="' + tabID + '"] .print-tab-menu > li[data-tab-menu="' + menu + '"]').addClass('active');
                $('.print-tab[data-tab-id="' + tabID + '"] .print-tab-content > div[data-tab-content="' + menu + '"]').addClass('view');
            }

        } else {
            $('.print-tab[data-tab-id="' + tabID + '"] .print-tab-menu > li:eq(0)').addClass('active');
            $('.print-tab[data-tab-id="' + tabID + '"] .print-tab-content > div:eq(0)').addClass('view');
        }
    });



    $(".print-tab .print-tab-menu > li").click(function(event) {
        var $this = $(this),
            $data = $this.data('tab-menu'),
            $tabID = $this.parent().parent().data('tab-id');
        if (!$(this).hasClass("active")) {

            window.location.hash = $data;

            $('.print-tab[data-tab-id="' + $tabID + '"] .print-tab-menu > li').removeClass('active');
            $(this).addClass('active');

            $('.print-tab[data-tab-id="' + $tabID + '"] .print-tab-content > div.view').removeClass('view');
            $('.print-tab[data-tab-id="' + $tabID + '"] .print-tab-content > div[data-tab-content="' + $data + '"]').addClass('view');
        }
    });
});