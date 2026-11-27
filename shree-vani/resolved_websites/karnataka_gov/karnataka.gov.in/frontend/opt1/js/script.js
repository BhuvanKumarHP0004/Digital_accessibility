function getSize() {
    size = $("p,h1,h2,h3,h4,h5,h6,a,.item1,.container,li,span,ul,.panel-heading ,td,tr,th,table,button").css("font-size");
    size = parseInt(size, 10);
    $("#font-size").text(size);
}

//get inital font size
getSize();

$("#up").on("click", function() {

    // parse font size, if less than 50 increase font size
    if ((size + 1) <= 20) {
        $("p,h1,h2,h3,h4,h5,h6,a,.item1,.container,li,span,ul,.panel-heading ,td,tr,th,table,button").css("font-size", "+=1");
        $("#font-size").text(size += 1);
    }
});

$("#down").on("click", function() {
    if ((size - 1) >= 9) {
        $("p,h1,h2,h3,h4,h5,h6,a,.item1,.container,li,span,ul,.panel-heading ,td,tr,th,table,button").css("font-size", "-=1");
        $("#font-size").text(size -= 1);
    }
});



jQuery(document).ready(function($) {





    $("#toggle3").click(function() {

        var elem = $("#toggle3").text();
        if (elem == "Read More") {
            //Stuff to do when btn is in the read more state
            $("#toggle3").text("Read Less");
            $("#text").slideDown();
        } else {
            //Stuff to do when btn is in the read less state
            $("#toggle3").text("Read More");
            $("#text").slideUp();
        }
    });


    $("#toggle2").click(function() {

        var elem = $("#toggle2").text();
        if (elem == "ಮತ್ತಷ್ಟು ಓದಿ") {
            //Stuff to do when btn is in the read more state
            $("#toggle2").text("ಕುಗ್ಗಿಸಿ");
            $("#text2").slideDown();
        } else {
            //Stuff to do when btn is in the read less state
            $("#toggle2").text("ಮತ್ತಷ್ಟು ಓದಿ");
            $("#text2").slideUp();
        }
    });
});

$(".pn-ProductNav_Link").click(function() {
    $(".pn-ProductNav_Link").removeClass("activet");
    // $(".pn-ProductNav_Link").addClass("active"); // instead of this do the below 
    $(this).addClass("activet");
});


$("td,table,tr,th,p,a,span,h1,h2,h3,h4,h5,h6,li,ul").html(function(i, html) {
    return html.replace(/&nbsp;/g, '');
});

$('table').addClass('table-striped');
$('table').addClass('table-bordered');

function goBack() {
    window.history.back();
}

function goForward() {
    window.history.forward();
}




$('[data-toggle="tooltip"]').tooltip();

$('td,tr,table').removeAttr('width');


$('td,tr,table').removeAttr('style');

$("td").html(function(i, html) {
    return html.replace(/&nbsp;/g, '');
});

$('table').addClass('table-striped');


$("marquee").hover(function() {
    this.stop();
}, function() {
    this.start();
});



$(".multi-level").each(function() {
    if ($(this).children("li").length >= 10)
        $(this).addClass("large_sub_menu");
});
$(".large_sub_menu li").hover(function() {
    $(this).children("ul").children("li").children("a").css('font-weight', 'bold');
});


// $('#table-archive').each(function(){
// 	$('h2').replaceWith(function(){
// 		return $('p',this);
// 	})
// });