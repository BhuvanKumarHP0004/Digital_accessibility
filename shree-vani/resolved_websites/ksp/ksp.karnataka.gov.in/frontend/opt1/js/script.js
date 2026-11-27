$(document).ready(function() {





    $('#amModal').modal('show');
});



$("th").replace(/([A-Z])([A-Z])/g, '$1 $2');

$(document).ready(function() {

    var scale = 1,
        panning = false,
        pointX = 0,
        pointY = 0,
        start = {
            x: 0,
            y: 0
        },
        zoom = document.getElementById("zoom");

    function setTransform() {
        zoom.style.transform = "translate(" + pointX + "px, " + pointY + "px) scale(" + scale + ")";
    }

    zoom.onmousedown = function(e) {
        e.preventDefault();
        start = {
            x: e.clientX - pointX,
            y: e.clientY - pointY
        };
        panning = true;
    }

    zoom.onmouseup = function(e) {
        panning = false;
    }

    zoom.onmousemove = function(e) {
        e.preventDefault();
        if (!panning) {
            return;
        }
        pointX = (e.clientX - start.x);
        pointY = (e.clientY - start.y);
        setTransform();
    }

    zoom.onwheel = function(e) {
        e.preventDefault();
        var xs = (e.clientX - pointX) / scale,
            ys = (e.clientY - pointY) / scale,
            delta = (e.wheelDelta ? e.wheelDelta : -e.deltaY);
        (delta > 0) ? (scale *= 1.2) : (scale /= 1.2);
        pointX = e.clientX - xs * scale;
        pointY = e.clientY - ys * scale;

        setTransform();
    }



    var $select1 = $('#select1'),
        $select2 = $('#select2'),
        $options = $select2.find('option');

    $select1.on('change', function() {
        alert("hi");
        $select2.html($options.filter('[value="' + this.value + '"]'));
    }).trigger('change');

});




$("marquee").hover(function() {
    this.stop();
}, function() {
    this.start();
});


$('td,tr,table').removeAttr('width');


$('td,tr,table').removeAttr('style');

$("td").html(function(i, html) {
    return html.replace(/&nbsp;/g, '');
});

$('table').addClass('table-striped');
$('table').addClass('table');

$(function() {
    $("ul#ticker01").liScroll();
});








//Make sure the user has scrolled at least double the height of the browser
var toggleHeight = $(window).outerHeight() * 0;

$(window).scroll(function() {
    if ($(window).scrollTop() > toggleHeight) {
        //Adds active class to make button visible
        $(".m-backtotop").addClass("active");

        //Just some cool text changes

    } else {
        //Removes active class to make button visible
        $(".m-backtotop").removeClass("active");

        //Just some cool text changes

    }
});


//Scrolls the user to the top of the page again
$(".m-backtotop").click(function() {
    $("html, body").animate({
        scrollTop: 0
    }, "slow");
    return false;
});





window.onscroll = function() {
    myFunction()
};

var header = document.getElementById("navbar-default");
var sticky = header.offsetTop;

function myFunction() {
    if (window.pageYOffset > sticky) {
        header.classList.add("sticky");
    } else {
        header.classList.remove("sticky");
    }
}


$(function() {
    $('.nav li ').hover(function() {
            $(this).addClass('open');
        },
        function() {
            $(this).removeClass('open');
        });
});









$('[data-toggle="tooltip"]').tooltip();



function goBack() {
    window.history.back();
}

function goForward() {
    window.history.forward();
}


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
    if ((size - 2) >= 12) {
        $("h1,a,h2,h3,h4,h5,h6,p,pre").css("font-size", "-=2");
        $("#font-size").text(size -= 2);
    }
});


$(function() {
    "use strict";

    var htmlBody = $('html, body');
    var windo = $(window);

    //fixed menu


    $(".search").on('click', function() {
        $(".search-box").toggle();
        $("input[type='search']").focus();
    });


    $('.searh').on('click', function() {
        $('#myOverlay').fadeIn();

    });

    $('.closebtn').on('click', function() {
        $('#myOverlay').fadeOut();

    });








    //animation scroll js

    $('.menu ul li a').on('click', function() {
        if (location.pathname.replace(/^\//, '') === this.pathname.replace(/^\//, '') && location.hostname === this.hostname) {
            var target = $(this.hash);
            target = target.length ? target : $('[name=' + this.hash.slice(1) + ']');
            if (target.length) {
                htmlBody.animate({
                    scrollTop: target.offset().top - 150
                }, 1000);
                return false;
            }
        }
    });




    //venobox js

    $('.venobox').venobox();


    //progressbar js
    $('#jq').LineProgressbar({
        percentage: 90,
        radius: '3px',
        height: '10px',
        fillBackgroundColor: '#2a4896'
    });
    $('#html').LineProgressbar({
        percentage: 85,
        radius: '3px',
        height: '10px',
        fillBackgroundColor: '#5d3b15'
    });
    $('#css').LineProgressbar({
        percentage: 75,
        radius: '3px',
        height: '10px',
        fillBackgroundColor: '#344a1f'
    });
    $('#cs').LineProgressbar({
        percentage: 80,
        radius: '3px',
        height: '10px',
        fillBackgroundColor: '#392960'
    });

    //protfolio js
    $('.responsive').slick({
        dots: false,
        infinite: true,
        arrows: true,
        speed: 200,
        prevArrow: '<i class="fa fa-angle-left"></i>',
        nextArrow: '<i class="fa fa-angle-right"></i>',
        slidesToShow: 3,
        slidesToScroll: 1,
        responsive: [{
                breakpoint: 992,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 1,
                    infinite: true,
                }
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 1
                }
            },
            {
                breakpoint: 576,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1
                }
            }
            // You can unslick at a given breakpoint now by adding:
            // settings: "unslick"
            // instead of a settings object
        ]
    });

    function getRandomString(length) {
        var randomChars = 'abcdefghijklmnopqrstuvwxyz';
        var result = '';
        for (var i = 0; i < length; i++) {
            result += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
        }
        return result;
    }
    $("#district_id").change(function() {
        var dist_id = $(this).val();
        if (dist_id == 0)
            return false;
        $("#fir_pdf_link").html("<div class='alert alert-warning'>Please wait...</div>");
        $.ajax({
            url: "/police_stations_by_district_id/" + dist_id,
            dataType: "JSON",
            success: function(data) {
                var option_list = "<option value='0'>Select Police Station</option>";
                for (var i = 0; i < data.length; i++) {
                    option_list += "<option value='" + data[i].ps_id + "' data-email='" + data[i].email + "' data-phone='" + data[i].phone + "' data-name='" + data[i].ps_name + "' data-address='" + data[i].station_address + "' data-lat='" + data[i].latitude + "' data-lng='" + data[i].longitude + "'>" + data[i].ps_name + "</option>";
                }
                $("#ps_id").html(option_list);
                $("#fir_pdf_link").html("");
                return true;
            }
        });
    });

    function changeCaptcha(captcha_img_obj) {
        var captcha_image_src = captcha_img_obj.attr("src");
        var captcha_base_url = captcha_image_src.split("?")[0];
        var random_str = getRandomString(5);
        var new_captcha_image_src = captcha_base_url + "?" + random_str;
        var captcha_image_src = captcha_img_obj.attr("src", new_captcha_image_src);
    }
    $(".refresh_captcha").click(function() {
        changeCaptcha($("#captcha").siblings("span").children("img"));
    });
    $("#search_fir").click(function() {
        var preffix = "10";
        var d_id = $("#district_id").val();
        var ps_id = $("#ps_id").val();
        var year = $("#year").val();
        var fir_num = $("#fir_num").val();
        var captcha = $("#captcha").val();
        if (!d_id || !ps_id || !year || !fir_num || !captcha) {
            $("#fir_pdf_link").html("<div class='alert alert-danger'>All fields including captcha are mandatory, please fill all fields</div>");
            return false;
        }
        var is_fir_four_digit_num = /^\d{4}$/.test(fir_num);
        if (!is_fir_four_digit_num) {
            $("#fir_pdf_link").html("<div class='alert alert-danger'>FIR Number shoud be a four digit number only.</div>");
            return false;
        }
        $("#fir_pdf_link").html("<div class='alert alert-warning'>Please wait...</div>");
        var fir_year = year;

        if (ps_id.length == 3)
            ps_id = "0" + ps_id;
        else if (ps_id.length == 2)
            ps_id = "00" + ps_id;
        else if (ps_id.length == 1)
            ps_id = "000" + ps_id;

        var fir_file = preffix + d_id + ps_id + year + fir_num;
        var fir_anchor = "<div class='alert alert-success'><a class='btn btn-sm btn primary' style='color:#FFFFFF;' target='_blank' href='/open_fir_copy/" + fir_year + "/" + fir_file + "'>Open FIR Copy</a></div>";
        $.ajax({
            url: "/is_fir_there/" + fir_year + "/" + fir_file + "/" + captcha,
            type: "GET",
            dataType: "JSON",
            error: function() {
                $("#fir_pdf_link").html("<div class='alert alert-danger'>No FIR Found, Retry</div>");
            },
            success: function(data) {
                if (data.status_code == 200) {
                    changeCaptcha($("#captcha").siblings("span").children("img"));
                    $("#fir_pdf_link").html(fir_anchor);
                } else if (data.status_code == 501)
                    $("#fir_pdf_link").html("<div class='alert alert-danger'>Invalid Captcha</div>");
                else {
                    changeCaptcha($("#captcha").siblings("span").children("img"));
                    $("#fir_pdf_link").html("<div class='alert alert-danger'>No FIR Found</div>");
                }
            }
        });
    });
    $("#search_address").click(function() {
        //$("#address_block").html("No Data Found");
        var ps_id = $("#ps_id").val();
        if (!ps_id)
            return false;
        var ps = $("#ps_id").find("option[value='" + ps_id + "']");
        $(".ps_name").text(ps.data("name"));
        $(".ps_email").text(ps.data("email"));
        $(".ps_phone").text(ps.data("phone"));
        $(".ps_address").text(ps.data("address"));

        window.lat = ps.data("lat");
        window.lng = ps.data("lng");
        initMap();
        $("#ps_map").addClass("ps_map");
    });
});
window.lat = 15.01;
window.lng = 75.93;

function initMap() {
    let map;
    var myLatlng = new google.maps.LatLng(window.lat, window.lng);
    var myOptions = {
        zoom: 18,
        center: myLatlng,
        mapTypeId: google.maps.MapTypeId.ROADMAP
    }
    map = new google.maps.Map(document.getElementById("ps_map"), myOptions);
    var marker = new google.maps.Marker({
        position: myLatlng,
        map: map,
        title: "PS Location"
    });


}