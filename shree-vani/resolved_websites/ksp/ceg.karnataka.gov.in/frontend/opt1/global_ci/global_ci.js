$(document).ready(function() {



    var url = window.location.href;
    var split = url.split("/");
    var last = split[split.length - 1];

    if (last == "kn" || last == "") {

        var lang = "kn";

    }

    if (last == "en" || last == "english") {

        var lang = "en";
    }


    var d = new Date();
    var time = d.getTime();




    $('#amModal').modal('show');
});