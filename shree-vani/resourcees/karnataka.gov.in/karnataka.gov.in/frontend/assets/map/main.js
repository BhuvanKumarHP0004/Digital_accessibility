$(document).ready(function(e) {
    // $('g').on("click",function(e){
    // $('#headimage').toggle();
    //  });

    if (sessionStorage.getItem("selectedDistrict") != null) {
        var seldis = sessionStorage.getItem("selectedDistrict");

        $("#dtitle").text($("#" + seldis + " tr:first").text());
        if (seldis == "chitradurga-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHITRADURGA.jpg')")
        } else if (seldis == "vijayapura-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/VIJAYAPURA.jpg')")
        } else if (seldis == "bidar-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/bidar.jpg')")
        } else if (seldis == "kalaburgi-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/gulbarga.jpg')")
        } else if (seldis == "haveri-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/HAVERI.jpg')")
        } else if (seldis == "uttarkannada-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/UTTAR-KANNADA.jpg')")
        } else if (seldis == "gadag-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/GADAG.jpg')")
        } else if (seldis == "dharwad-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/DHARWADA.jpg')")
        } else if (seldis == "yadagir-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/YADGIRI.jpg')")
        } else if (seldis == "koppal-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/KOPPALA.jpg')")
        } else if (seldis == "belagavi-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BELAGAVI.jpg')")
        } else if (seldis == "bagalkote-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BAGALKOTE.jpg')")
        } else if (seldis == "raichur-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/RAICHUR.jpg')")
        } else if (seldis == "kolar-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/KOLAR.jpg')")
        } else if (seldis == "Chickmanglur-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHIKMAGALURU.jpg')")
        } else if (seldis == "udupi-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/UDUPI.jpg')")
        } else if (seldis == "davangere-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/DAVANAGERE.jpg')")
        } else if (seldis == "kodagu-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/KODAGU.jpg')")
        } else if (seldis == "Shimoga-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/SHIVAMOGGA.jpg')")
        } else if (seldis == "bellary-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BALLARY.jpg')")
        } else if (seldis == "bangalore_urban-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BENGALURU-URBAN.jpg')")
        } else if (seldis == "chamrajnagar-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHAMARAJNAGAR.jpg')")
        } else if (seldis == "mysore-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/MYSORE.jpg')")
        } else if (seldis == "mandya-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/MANDYA.jpg')")
        } else if (seldis == "ramanagara-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/RAMANAGAR.jpg')")
        } else if (seldis == "bangalore_rural-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BENGALURU-RURAL.jpg')")
        } else if (seldis == "chickbellapur-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHIKKABALLAPURA.jpg')")
        } else if (seldis == "tumakur-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/TUMAKURU.jpg')")
        } else if (seldis == "hassan-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/HASSAN.jpg')")
        } else if (seldis == "dakshinkannada-data") {
            $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/DAKSHINA-KANNADA.jpg')")
        }





    }

});


$("g").on('click', function() {

    var district = $(this).attr('data-id');
    sessionStorage.setItem("selectedDistrict", district);
    //console.log(sessionStorage.getItem("selectedDistrict"));
    var dd = sessionStorage.getItem("selectedDistrict");

    // console.log(dd);
    // console.log($("#"+dd+" tr:first").text());
    $("#dtitle").text($("#" + dd + " tr:first").text());
    $("#dtitle").addClass('tittle');
    //#("#"+dd).
    $('.hideDivs').hide();
    $('#' + district).show();

    if (dd == "chitradurga-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHITRADURGA.jpg')")
    } else if (dd == "vijayapura-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/VIJAYAPURA.jpg')")
    } else if (dd == "bidar-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/bidar.jpg')")
    } else if (dd == "kalaburgi-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/gulbarga.jpg')")
    } else if (dd == "haveri-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/HAVERI.jpg')")
    } else if (dd == "uttarkannada-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/UTTAR-KANNADA.jpg')")
    } else if (dd == "gadag-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/GADAG.jpg')")
    } else if (dd == "dharwad-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/DHARWADA.jpg')")
    } else if (dd == "yadagir-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/YADGIRI.jpg')")
    } else if (dd == "Koppal-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/KOPPALA.jpg')")
    } else if (dd == "belagavi-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BELAGAVI.jpg')")
    } else if (dd == "bagalkote-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BAGALKOTE.jpg')")
    } else if (dd == "raichur-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/RAICHUR.jpg')")
    } else if (dd == "kolar-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/KOLAR.jpg')")
    } else if (dd == "Chickmanglur-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHIKMAGALURU.jpg')")
    } else if (dd == "udupi-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/UDUPI.jpg')")
    } else if (dd == "davangere-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/DAVANAGERE.jpg')")
    } else if (dd == "kodagu-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/KODAGU.jpg')")
    } else if (dd == "Shimoga-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/SHIVAMOGGA.jpg')")
    } else if (dd == "bellary-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BALLARY.jpg')")
    } else if (dd == "bangalore_urban-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BENGALURU-URBAN.jpg')")
    } else if (dd == "chamrajnagar-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHAMARAJNAGAR.jpg')")
    } else if (dd == "mysore-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/MYSORE.jpg')")
    } else if (dd == "mandya-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/MANDYA.jpg')")
    } else if (dd == "ramanagara-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/RAMANAGAR.jpg')")
    } else if (dd == "bangalore_rural-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/BENGALURU-RURAL.jpg')")
    } else if (dd == "chickbellapur-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/CHIKKABALLAPURA.jpg')")
    } else if (dd == "tumakur-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/TUMAKURU.jpg')")
    } else if (dd == "hassan-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/HASSAN.jpg')")
    } else if (dd == "dakshinkannada-data") {
        $("#htitle").css("background", "url('https://karnataka.gov.in/frontend/assets/img/mapimages/DAKSHINA-KANNADA.jpg')")
    }


});


$("g").click(function() {
    $(".findme").addClass("col-md-4 map-fix");
});



$('.clickable').on('click', function() {
    $('g').removeClass('activem');
    $(this).addClass('activem');
    var id = $(this).attr("id").toString();
    sessionStorage.setItem("selectedId", id);

});

$('document').ready(function(e) {
    // alert("hi");
    $('#bangalore_urban-data').show();
    $('#BANGALORE_URBAN').addClass('activem');
});