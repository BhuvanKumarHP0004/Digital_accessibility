var idleTime = 0;

function showtext() {
    $(".more-text").css("display", "block");
    $(".read-more").css("display", "none");
    $(".read-less").css("display", "block");
    // $(this).siblings(".more-text").contents().unwrap();
    // $(this).remove();
    // $(".read-more").click(function(){
    // $(this).siblings(".more-text").contents().unwrap();
    // $(this).remove();
    // });
}

function showlesstext() {
    $(".more-text").css("display", "none");
    $(".read-more").css("display", "block");
    $(".read-less").css("display", "none");
    // $(this).siblings(".more-text").contents().unwrap();
    // $(this).remove();
    // $(".read-more").click(function(){
    // $(this).siblings(".more-text").contents().unwrap();
    // $(this).remove();
    // });
}


/************************************************************************************************************************
 //---------Function to change value in input field when user clicks on options from drop down list---------------------//
*************************************************************************************************************************/
function changeInputfield(msg) {
    var selmsg = msg;
    var inputmsg = $("#InputEnter").val();
    // //alert(inputmsg);
    inputmsg = inputmsg.trim();
    var arr = inputmsg.split(" ");
    var len = arr.length;
    inputmsg = arr[len - 1];
    $("#InputEnter").val($("#InputEnter").val().replace(inputmsg, selmsg));
}

$(document).ready(function() {
    $(".Messenger_header").after(`<marquee width="100%" direction="left" class="msg_vani" scrollamount="5">
        <div id="lbl_msg" style="display:block;color:red">Note: Do not enter any personal information like Name, Phone Number, Aadhaar Number, Account Number, Password, PIN, OTP etc. in Chatbot.</div>

     </marquee>`);
    var idleInterval = setInterval(timerIncrement, 60000);
    $(this).mousemove(function(e) {
        idleTime = 0;
    });
    $(this).keypress(function(e) {
        idleTime = 0;
    });

    /************************************************************************************************************************
     //---------Function to stop ASR service when idle---------------------//
    *************************************************************************************************************************/
    function timerIncrement() {
        idleTime = idleTime + 1;
        if (idleTime > 10) {
            if (flag == 1) {
                stopASRService();
            }
        }
    }

    $("#ddl_list").css("display", "none");


    //When any key is pressed in input field 
    $("#InputEnter").on("keypress", function(e) {
        if (botlang != "eng" && matraFlg == 1) {
            if (e.which == " " || e.which == "Spacebar" || e.which == "32" || e.which == "13") //check for spacebar or enter key
            {
                var msg = $(".Input_field").val().trim();
                var arr = msg.split(" ");
                var len = arr.length;
                input = arr[len - 1];
                const chatReg = /^[\p{L}\p{M}0-9.,@\s\u200C\u200D]+$/u;
                var booltestRegex = chatReg.test(input);
                if (booltestRegex) {
                    callMatraApi(); //cal matra api to convert text into selected language
                } else {

                    alert("Only . , @ and , characters are allowed.");
                    var newString = [...input].filter(char => chatReg.test(char)).join('');
                    $("#InputEnter").val($("#InputEnter").val().replace(input, newString));
                }
            } else {
                $("#ddl_list").css("display", "none"); //hides options drop down list
            }
        }
    });



    //when user clicks on close btn in drop down list
    $("#ddl_list").on('click', '.close', function() {
        $("#ddl_list").css("display", "none"); //hides drop down list
    });


    $('.Messages_list').on('click', '.btn', function() {
        //alert(this.id);
        var button_id = this.id;
        var msg = $(this).text();
        var parentmsg = $(this).parent().text();
        //alert(parentmsg);
        if (msg == 'click') {
            var parentmsg = parentmsg.replace(/click/g, '');
            generate_message(parentmsg);
        } else {
            //alert(msg);
            generate_message(msg);
        }
    });



    $('.modal').on('show.bs.modal', function(e) {
        var open = $(this).attr('data-easein');
        if (open == 'shake') {
            $('.modal-dialog').velocity('callout.' + open);
        } else if (open == 'pulse') {
            $('.modal-dialog').velocity('callout.' + open);
        } else if (open == 'tada') {
            $('.modal-dialog').velocity('callout.' + open);
        } else if (open == 'flash') {
            $('.modal-dialog').velocity('callout.' + open);
        } else if (open == 'bounce') {
            $('.modal-dialog').velocity('callout.' + open);
        } else if (open == 'swing') {
            $('.modal-dialog').velocity('callout.' + open);
        } else {
            $('.modal-dialog').velocity('transition.' + open);
        }
    });

    //------------------------------------------------for voice bot--------------------------------------------------------//
    /************************************************************************************************************************
           ------------------------when user proceed with the selected langauge----------------------------------------
        *************************************************************************************************************************/
    $("#btn_ok").click(function() {
        var flag1 = 0;
        botlang = $('input[name="optradio"]:checked').val(); //stores selected language in a variable

        if (botlang != "eng") {
            $("#lbl_msg").css("display", "block");
        }

        //check whether selected language is available in voice

        for (var key in voicelang) {
            if (botlang == key) {
                voice_lang = voicelang[key];
                flag1 = 1;
                break;
            }
        }
        flag1 = 1;
        //if not present then show another dialog to choose other lang or continue without voice
        if (flag1 == 0) {
            $('input[name="optradio"]:checked').attr("disabled", true);
            $('#myModal').modal('hide');
            $('#langModal').modal('show');
        } else {
            $('#myModal').modal('hide');
            showMessageDialog();
        }


    });

    /************************************************************************************************************************
           //---------------------------------If user wants to choose another language--------------------------------------//
        *************************************************************************************************************************/

    $("#btn_choselang").click(function() {
        $('#myModal').modal('show');
        $('#langModal').modal('hide');
    });

    /************************************************************************************************************************
           //-----------------------------If user wants to continue without voice language---------------------------//
        *************************************************************************************************************************/

    $("#btn_continue").click(function() {
        $('#langModal').modal('hide');
        $(".Layout").toggle();
        $(".chat_on").hide(1000);
        $(".Messages_list").empty();
        $(".Input_field").prop('disabled', true);
        $('.Messenger_header').find('img').attr('src', 'https://vani-hyd.nic.in/nspBot/images/vani-gif.png');
        $('#img_phone').css("display", "none"); //hide mic
        CALLInvoke();
    });

    /************************************************************************************************************************
          //-----------------------------------------------Show Message Dialog----------------------------------------//
        *************************************************************************************************************************/

    function showMessageDialog() {
        //restartconnectionService();   //connect with asr service
        $(".Layout").toggle();
        //$('#img_phone').css("display", "none"); //hide mic
        $(".chat_on").hide(1000);
        $(".Messages_list").empty();
        $(".Input_field").prop('disabled', true);
        $('.Messenger_header').find('img').attr('src', 'https://vani-hyd.nic.in/nspBot/images/vani-gif.png');
        CALLInvoke();
        //ShowhideMic();   //check whether to show the mic or not
    }
    //------------------------------------------------End voice------------------------------------------------------------------//


    $(".rotate").click(function() {
        $(".rotating").toggleClass("down");
    })


    //---------------------- Chat Init ---------------------------------------------------------------------------//
    $(".chat_on").click(function() {
        //connectASRService();
        //if multiple languages are there show language selection dialog else continue with default eng lang
        if (multilangchatbot == 0) {
            botlang = "eng";
            $(".Layout").toggle();
            $(".chat_on").hide(1000);
            $(".Messages_list").empty();
            $(".Input_field").prop('disabled', true);
            $('.Messenger_header').find('img').attr('src', 'https://vani-hyd.nic.in/nspBot/images/vani-gif.png');
            CALLInvoke();

            //restartconnectionService();     //connect with asr service
            //ShowhideMic();      //check whether to show the mic or not
        } else {
            $('#myModal').modal('show'); //show language selection dialog
        }

    });


    //---------------------- Chat Close ---------------------------------------------------------------------------//

    $(".chat_close_icon").click(function() {
        $("#logToSave").html("");
        $(".Messages_list").empty();
        $(".Input_field").prop('disabled', false);
        $(".Layout-open").removeClass('Layout-open-max');
        $(".Layout-expand").removeClass('Layout-expand-max');
        $(".chat_minimize_icon").find("i").removeClass('fa-window-maximize').addClass('fa-window-minimize');
        $(".Layout").toggle();
        $(".chat_on").show(1000);
        //$('#img_phone_slash').click();
        $("#InputEnter").val("");
        //stopASRService();  //stop connection with asr service
        $("#ddl_list").css("display", "none"); //hides options list
    });


    //---------------------- Chat Minimize ---------------------------------------------------------------------------//

    $(".chat_minimize_icon").click(function() {
        $(".Layout-open").toggleClass('Layout-open-max');
        $(".Layout-expand").toggleClass('Layout-expand-max');
        $(this).find("i").toggleClass('fa-window-maximize').toggleClass('fa-window-minimize');
        //$(".Messenger_content").slideToggle();
    });


    //---------------------- Chat SEND Button/ Keyboard Enter Button ---------------------------------------------------------------------------//  

    $("#buttonenter").click(function(e) {
        var booltestRegex = "";
        e.preventDefault();
        $("#ddl_list").css("display", "none");
        var chatReg = /^[a-zA-Z0-9.,@\s]+$/;

        var msg = $(".Input_field").val();
        msg = msg.replace(/<script.*?>.*?<\/script>/gi, "");
        msg = msg.replace(/<.*?on\w+.*?=.*?>/gi, "");
        msg = msg.replace(/javascript:/gi, "");
        if (msg.trim() == '') {
            return false;
        }
        if (Mediaflag == 1) {
            $('#img_phone_slash').click();
        }
        //generate_message(msg, 'self');
        if (botlang == "eng") {
            booltestRegex = chatReg.test(msg);
        } else {
            booltestRegex = true;
        }
        if (booltestRegex) {

            generate_message(msg, 'self');
        } else {
            alert("Only . , @ and , characters are allowed.");
        }
    });

    // Get the input field
    var input = document.getElementById("InputEnter");

    // Execute a function when the user releases a key on the keyboard
    input.addEventListener("keyup", function(event) {
        // Number 13 is the "Enter" key on the keyboard

        if (event.keyCode === 13) {
            // Cancel the default action, if needed
            event.preventDefault();
            // Trigger the button element with a click
            document.getElementById("buttonenter").click();
        }
    });

    input.onkeyup = function() {
        // Validate lowercase letters

        //if bot language is eng then check input validation
        if (botlang == "eng") {
            var invalidchar = /^[a-zA-Z0-9]+[0-9a-zA-Z\\\/\!\(\)\-_\,\.\;\:\@\&\?\'\" )]*$/;
            var inval = input.value.substr(input.value.length - 1);
            if (input.value.length >= 250) {
                $('#InputEnter').attr('data-original-title', 'A maximum of 250 characters is allowed at a time for a single message.')
                    .tooltip('show');
            } else if (input.value.match(invalidchar) || !input.value || input.value == undefined || input.value == " " || input.value.length == 0) {
                //alert("hi");
                $('#InputEnter').attr('data-original-title', 'Invalid Character Used &#013; A maximum of 250 characters is allowed at a time for a single message. Allowed Special Characters are A-Z, a- z, 0-9, ! , ? , . , space , - , ( , ) , @ ,_ , \'\ , " , ; , : ,')
                    .tooltip('destroy');
            } else {
                //$('[data-toggle="tooltip"]').tooltip('show');
                //alert(inval);

                if (inval.match(invalidchar) || !inval || inval == undefined || inval == "" || inval.length == 0) {
                    $('#InputEnter').attr('data-original-title', 'Invalid Character Used' + " <br/> " + 'A maximum of 250 characters is allowed at a time for a single message. Allowed Special Characters are A-Z, a- z, 0-9, ! , ? , . , space , - , ( , ) , @ ,_ , \'\ , " , ; , : ,')
                        .tooltip('show');
                } else {
                    //alert("Hi");
                    $('#InputEnter').attr('data-original-title', 'Invalid Character ' + inval + ' Used')
                        .tooltip('show');
                }
            }
        }
    }


    // $(document).bind('ajaxStart', function(){
    // //$(this).show();
    // var str = "<div><span>VANI is typing</span> <div class=\"typing-loader\" style=\"float: right; margin-right: 66%; margin-top: 3%;\"></div></div>";
    //     $(".Messages_list").append(str);
    // }).bind('ajaxStop', function(){
    // //$(this).hide();
    // //$("div.typing-loader").remove();
    // });

    //---------------------- Live Typing (VANI is typing) ---------------------------------------------------------------------------//
    var to;
    $(document).bind('ajaxStart', function() {
        //$(this).show();
        var str = "<div class=\"appendMovingDots\" style=\"font-size:14px; color:black;\">VANI is typing</div>";
        var str2 = "<div class=\"typing-loader\"></div>";
        to = setTimeout(function() {
            $(".typing").append(str);
            $(".Messages_list").append(str2);
        }, 1000);
    }).bind('ajaxStop', function() {
        clearTimeout(to);
        //$(this).hide();
        $("div.appendMovingDots").remove();
        $("div.typing-loader").remove();
    });



    $("#quickTagScroll li").click(function() {
        alert(this.id); // id of clicked li by directly accessing DOMElement property
        alert($(this).attr('id')); // jQuery's .attr() method, same but more verbose
        alert($(this).html()); // gets innerHTML of clicked li
        alert($(this).text()); // gets text contents of clicked li
    });



});



//---------------------- Scroll buttons ---------------------------------------------------------------------------//


/*function validateEmail(sEmail) {
    var regex = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)?@[a-zA-Z][a-zA-Z-0-9]*\.[a-zA-Z]+(\.[a-zA-Z]+)?$/;
    if (regex.test(sEmail.trim())) {
        return true;
    }
    else {
        return false;
    }
}
function validatePanNo(PanNo) {
    var regex = /^([a-zA-Z]{5})(\d{4})([a-zA-Z]{1})$/;
    if (regex.test(PanNo)) {
        return true;
    }
    else {
        return false;
    }
}
*/


window.moveLeft = function() {
    $("#quickTagScroll").animate({
        scrollLeft: "-=156px"
    })
}, window.moveRight = function() {
    $("#quickTagScroll").animate({
        scrollLeft: "+=156px"
    })
}


//---------------------- Generate Chatbubble (User) ---------------------------------------------------------------------------//


function generate_message(msg, type) {

    var str = "<div class=\"containermsg_user darker\">\n" +
        "                  <img class=\"img-responsive right\" src=\"https://vani-hyd.nic.in/nspBot/images/user.png\"  alt=\"Vani\">\n" +
        "                 <p>" + msg + "</p> \n" +
        "                </div>";

    $(".Messages_list").append(str);
    $(".Input_field").val('');
    $(".Messages").stop().animate({
        scrollTop: $(".Messages")[0].scrollHeight
    }, 1000);
    messageSent(msg);

}

//---------------------- Generate Chatbubble (VANI) ---------------------------------------------------------------------------//
function generate_message_vani(msg, type) {


    if (type == "VaniIntent") {
        var str = "<div class=\"scrollIntent\">\r\n" +
            "                \r\n" +
            "                 <p class=\"show-read-more\">" + msg + "</p>\r\n" +
            "               </div>";
        $(".Messages_list").append(str);

        $(".show-read-more").each(function() {
            var myStr = msg;
            var maxLength = 1000;
            if ($.trim(myStr).length > maxLength) {
                var newStr = $.trim(myStr).substring(0, maxLength);
                var removedStr = $.trim(myStr).substring(maxLength, $.trim(myStr).length);
                $(this).empty().html(newStr);
                $(this).append(' <a id="anc" class="read-more" onclick="showtext()">read more...</a>');
                //$(this).append(' <button id="anc" type=\"button\" style=margin-bottom:1%; class=\"btn-primary\">read more...</button>');

                //$(this).append(' <span id="anc" class="read-more">read more...</span>');
                $(this).append('<span class="more-text">' + removedStr + ' </span>');

                $(this).append(' <a id="anc" class="read-less" onclick="showlesstext()">read less...</a>');

            }
        });
    } else {
        msg = msg.replace(/\n/g, "<br />");
        var str = "<div class=\"containermsg_vani\">\r\n" +
            "               <img class=\"img-responsive\" src=\"https://vani-hyd.nic.in/nspBot/images/vani-gif.png\" alt=\"Vani\">   \r\n" +
            "                 <p>" + msg + "</p>\r\n" +
            "               </div>";
        $(".Messages_list").append(str);

    }



    $(".Messages").stop().animate({
        scrollTop: $(".Messages")[0].scrollHeight
    }, 1000);

}


//---------------------- Generate Link Chatbubble (VANI) ---------------------------------------------------------------------------//
function generate_link_vani(msg, link_text, url, class_name) {

    msg = linkify(msg);

    var str = "<div class=\"containermsg_vani\">\r\n" +
        "               <img class=\"img-responsive\" src=\"https://vani-hyd.nic.in/nspBot/images/vani-gif.png\" alt=\"Vani\">   \r\n" +
        "                 <p>" + msg + "<a class = link_msg> " + link_text + "</a></p>\r\n" +
        "               </div>";
    $(".Messages_list").append(str);
    $(".Messages").stop().animate({
        scrollTop: $(".Messages")[0].scrollHeight
    }, 1000);
    $('a.link_msg').attr('href', url);
    $('a.link_msg').addClass(class_name);
}



function linkify(inputText) {
    var replacedText, replacePattern1, replacePattern2;
    //(\(https?:\/\/[^\s]+)|(https?:\/\/[^\s]+)
    replacedText = inputText.replace(/ *"here"*/g, '');
    replacedText = replacedText.replace(/[()]/g, '')
    replacePattern1 = /(\b(https?|ftp):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/gim;
    replacedText = replacedText.replace(replacePattern1, '<a href="$1" target="_blank">$1.</a>');

    //URLs starting with "www." (without // before it, or it'd re-link the ones done above).
    replacePattern2 = /(^|[^\/])(www\.[\S]+(\b|$))/gim;
    replacedText = replacedText.replace(replacePattern2, '$1<a href="http://$2" target="_blank">$2</a>');

    replacedText = replacedText.replace(/ *\n\n*/g, '<br>');
    return replacedText;
}


/*function list_buttons(event){
    alert("Button clicked");
    alert(event.button);
    $('ul.list-inline li').text()
}*/


var msg = "";
var contextName = "user";
var intentName = "";
var ChatCount = 0;
var startDate;
var box = null;
var count = 1;
var SessionID = null;
var chatLog = "";
var cdate = "";
var sid = "";
var did = "";
var appname = "nspChatBot";
var mode = "WebChatBot";
var df = "";
var status = "";
var lvalue = "";
var botlang = "";
var multilangchatbot = 1; //if multilingual chatbot set value=1 else 0
//var voicelang=[{Name:"eng",flag:"1"},{Name:"hi",flag:"1"},{Name:"bn",flag:"1"},{Name:"mr",flag:"1"},{Name:"ta",flag:"1"},{Name:"te",flag:"1"},{Name:"kn",flag:"1"}]; //voice language available
var voicelang = {
    "eng": "en",
    "hindi": "hi",
    "bengali": "bn",
    "marathi": "mr",
    "tamil": "ta",
    "telugu": "te",
    "kannada": "kn"
}; //voice language available
var voice_lang = "";
var panini_lang = {
    "eng": "eng_Latn",
    "hindi": "hin_Deva",
    "bengali": "ben_Beng",
    "marathi": "mar_Deva",
    "tamil": "tam_Taml",
    "telugu": "tel_Telu",
    "kannada": "kan_Knda",
    "gujarati": "guj_Gujr",
    "malayalam": "mal_Mlym",
    "assamese": "asm_Beng",
    "nepali": "npi_Deva",
    "oriya": "ory_Orya",
    "punjabi": "pan_Guru"
};
var matraFlg = 1; //for calling matra api
var trnsflg = "0"; //for calling transliteration api
var mSent = 0;

//---------------------- Initialize Chat Cont.---------------------------------------------------------------------------//

function CALLInvoke() {

    var srclang = "";
    var targlang = "eng_Latn";

    for (var key in panini_lang) {
        if (botlang == key) {
            srclang = panini_lang[key];
            break;
        }
    }

    var strtData = {
        MSG: msg,
        Sid: SessionID,
        IName: intentName,
        Count: ChatCount,
        app_name: appname,
        Mode: mode,
        dflag: df,
        lang: botlang,
        srclang: srclang,
        tarlang: targlang,
        trnsflg: trnsflg
    };
    var udata = JSON.stringify(strtData);
    $.ajax({
        url: "https://vani-hyd.nic.in/ChatBot3.0S/CallAPI.ashx", //CallAPI.ashx
        type: "POST",
        //contentType: "application/json; charset=utf-8",
        data: {
            ChatData: udata
        },
        success: function(data) {

            if (data != "") {

                if (data.RespMsg == 'exception') {
                    var str = "<img class=\"img-responsive\" src=\"https://vani-hyd.nic.in/nspBot/images/vani-gif.gif\" alt=\"Vani\"ṁ>\r\n" +
                        "           <div class=\"containermsg_vani\"> \r\n" +
                        "                 <p>Oops! Something went wrong. Please try again later.</p>\r\n" +
                        "                 <span class=\"time-right\">11:00</span>\r\n" +
                        "               </div>";
                    $(".Input_field").prop('disabled', true);
                    $(".Messages_list").append(str);
                } else {
                    var res = data.RespMsg;
                    //res=res+"<div class=\"show-read-more\">";
                    res = res.replace(/\$\$/g, "<button type=\"button\" style=margin-bottom:1%; class=\"btn btn-primary\">");
                    //res = res.replace(/\$\$/g, "<button type=\"button\" style=margin-bottom:1%; class=\"btn btn-primary collapse show\" aria-labelledby=\"containermsg_vani\">");
                    res = res.replace(/\$\#/g, "</button>");
                    res = res.split("$");
                    //res=res+"</div>";

                    var intentlist = data.IntentList;

                    //intentlist = intentlist.replace(/\$\$/g, "<button type=\"button\" style=margin-bottom:1%; class=\"btn btn-primary\">");
                    //res = res.replace(/\$\$/g, "<button type=\"button\" style=margin-bottom:1%; class=\"btn btn-primary collapse show\" aria-labelledby=\"containermsg_vani\">");
                    //intentlist = intentlist.replace(/\$\#/g, "</button>");
                    //intentlist = intentlist.split("$");

                    generate_message_vani(res[0], 'Vani');

                    //generate_message_vani(intentlist, 'VaniIntent');

                    $(".Input_field").prop('disabled', false);
                    SessionID = data.SessionId;
                    //$("#logToSave").append("CallInvoke: RespMsg= ", data.RespMsg,"<br/>", "Action =", data.Action, "<br/>", "IntentName =", data.IntentName, "<br/>"); 


                    // generate_message_vani(data.RespMsg, 'Vani');
                    // $(".Input_field").prop('disabled', false);
                    // SessionID = data.SessionId;
                    //$("#logToSave").append("<strong>RespMsg = </strong>", data.RespMsg,"<br/>", "<strong>Action = </strong>", data.Action, "<br/>", "<strong>IntentName = </strong>", data.IntentName, "<br/><br/>");                                    
                }
            }
        },
        error: function(jqXHR, textStatus, errorThrown) {
            // alert("Error  " + errorThrown);
        }
    });
}



//---------------------- Send Chat to Dialogflow ---------------------------------------------------------------------------//

function messageSent(msg) {
    /* This function is called when user enter something. */
    var booltestRegex = "";
    var regexT = new RegExp("^\\d{4}(0[1-9]|1[0-2])(0[1-9]|1[0-9]|2[0-9]|3[0-1])([0-9]{8})$");
    var filter = /^[0-9]+$/; /* To match only "Numeric Values" before and after characters */
    //Check the message enter by user against the given RegEx
    var chatReg = /^[a-zA-Z0-9]+[0-9a-zA-Z\\\/\!\(\)\-_\,\.\;\:\@\&\?\'\" )]*$/;
    //var chatReg = /^[a-zA-Z0-9]+[0-9a-zA-Z\,\.)]*$/;
    //var chatReg = /^[a-zA-Z0-9.,\s]+$/;
    //var chatReg = /^[0-9A-Za-z/\\\\]*$/;
    var srclang = "";
    var targlang = "eng_Latn";

    for (var key in panini_lang) {
        if (botlang == key) {
            srclang = panini_lang[key];
            break;
        }
    }
    if (botlang == "eng") {
        booltestRegex = chatReg.test(msg);
    } else {
        booltestRegex = true;
    }
    if (booltestRegex) {
        mSent = 1;
        var strtData = {
            MSG: msg,
            Sid: SessionID,
            IName: intentName,
            Count: ChatCount,
            app_name: appname,
            Mode: mode,
            dflag: df,
            lang: botlang,
            srclang: srclang,
            tarlang: targlang,
            trnsflg: trnsflg
        };
        var udata = JSON.stringify(strtData);
        //$("#chat_div").chatbox("option", "boxManager").addMsg(contextName, msg); 
        $.ajax({
            type: "POST",
            url: "https://vani-hyd.nic.in/ChatBot3.0S/CallAPI.ashx", //CallAPI.ashx                                               
            // contentType: "application/json; charset=utf-8",
            data: {
                ChatData: udata
            },
            success: function(data) {

                SessionID = data.SessionId;
                RespMsg = data.RespMsg;
                action = data.Action;
                intentName = data.IntentName;
                contextName = data.Context;
                ChatCount = data.Count;
                status = data.Status;
                lvalue = data.Lvalue;

                RespMsg = RespMsg.replace(/\$\$/g, "<button type=\"button\" style=margin-bottom:1%; class=\"btn btn-primary\">");
                //res = res.replace(/\$\$/g, "<button type=\"button\" style=margin-bottom:1%; class=\"btn btn-primary collapse show\" aria-labelledby=\"containermsg_vani\">");
                RespMsg = RespMsg.replace(/\$\#/g, "</button>");
                RespMsg = RespMsg.split("$");

                if (status == "dc") {
                    //trnsflg="0";
                    generate_message_vani(RespMsg[0], 'Vani');
                    $(".Input_field").prop('disabled', true);
                }
                // else if (status == "rm-pa") {
                // //trnsflg="1";
                // generate_message_vani(RespMsg[0], 'Vani');
                // $(".Input_field").prop('disabled', false);
                // }
                else if (status == "rmd") {
                    //trnsflg="0";
                    generate_message_vani(RespMsg[0], 'Vani');
                    $(".Input_field").prop('disabled', true);
                } else {
                    //trnsflg="0";
                    generate_message_vani(RespMsg[0], 'Vani');
                    //generate_link_vani(RespMsg, 'more', 'www.google.com', 'profile-link');
                    //$(".Input_field").prop('disabled', true);                                 
                }

                //$("#logToSave").append("<strong>User = </strong>", msg, "<br/>", "<strong>RespMsg = </strong> ", data.RespMsg, "<br/>", "<strong>Action = </strong>", data.Action, "<br/>", "<strong>IntentName = </strong>", data.IntentName, "<br/>","<strong>Ai Panini Msg = </strong>", data.UserMsg, "<br/><br/>");

                // $("#logToSave").append(
                // "<div class=\"table-responsive\">          \n" + 
                // "  <table class=\"table\">\n" + 
                // "    <thead>\n" + 
                // "      <tr>\n" + 
                // "        <th>User</th>\n" + 
                // "        <th>RespMsg</th>\n" + 
                // "        <th>Action</th>\n" + 
                // "        <th>IntentName</th>\n" + 
                // "      </tr>\n" + 
                // "    </thead>\n" + 
                // "    <tbody>\n" + 
                // "      <tr>\n" + 
                // "        <td>"+msg+"</td>\n" + 
                // "        <td>"+data.RespMsg+"</td>\n" + 
                // "        <td>"+data.Action+"</td>\n" + 
                // "        <td>"+data.IntentName+"</td>\n" + 
                // "      </tr>\n" + 
                // "    </tbody>\n" + 
                // "  </table>\n" + 
                // "  </div>");

            },
            error: function(jqXHR, textStatus, errorThrown) {
                // alert("Error  " + errorThrown);
            }
        });

    }
    // else{
    // mSent=0;
    // alert("Only . and , characters are allowed.");

    // }
}

/************************************************************************************************************************
          //------------------------------This function will call transliteration API----------------------//
*************************************************************************************************************************/
function callMatraApi() {

    var lang = "";
    // var lang_dict={"eng":"eng",
    // "hindi":"hindi",
    // "assamese":"assamese",
    // "bengali":"bengali",
    // "gujarati":"gujarati",
    // "kannada":"kannada",
    // "malayalam":"malayalam",
    // "marathi":"marathi",
    // "nepali":"nepali",
    // "oriya":"oriya",
    // "punjabi":"punjabi",
    // "tamil":"tamil",
    // "telugu":"telugu"
    // };

    var lang_dict = {
        "eng": "en",
        "hindi": "hi",
        "assamese": "as",
        "bengali": "bn",
        "gujarati": "gu",
        "kannada": "kn",
        "malayalam": "mr",
        "marathi": "ma",
        "nepali": "ne",
        "oriya": "or",
        "punjabi": "pa",
        "tamil": "ta",
        "telugu": "te"
    };
    for (var key in lang_dict) {
        if (botlang == key) {
            lang = lang_dict[key];
            break;
        }
    }


    var input = $("#InputEnter").val();
    //alert(inputmsg);
    var arr = input.split(" ");
    var len = arr.length;
    input = arr[len - 1];

    var chatReg = /^[a-zA-Z0-9]+[0-9a-zA-Z\\\/\!\(\)\-_\,\.\;\:\@\&\?\'\" )]*$/;
    //var chatReg = /^[a-zA-Z0-9.,@\s]+$/;
    for (var i in arr) {
        var inputmsg = arr[i];
        if (chatReg.test(inputmsg)) {
            $.ajax({
                url: "https://vani-hyd.nic.in/transliterationapi/callapi.ashx?inputmsg=" + inputmsg + "&srclang=" + "en" + "&tarlang=" + lang, //CallAPI.ashx
                type: "Get",
                async: false,
                success: function(data) {

                    $("#ddl_list").css("display", "block");
                    //data=JSON.parse(data);
                    $("#ddl_list").empty();
                    var closebtn = "<button type=\"button\" id=\"ddl_list_close\" class=\"close rotate\">&times;</button></div>";
                    $("#ddl_list").append(closebtn);
                    for (var i = 0; i < data.data.length && i < 5; i++) {
                        var opt = "<a class=\"dropdown-item\" style=\"cursor:pointer\" onclick=\"changeInputfield(this.innerHTML);\">" + data.data[i] + "</a></br>";
                        $("#ddl_list").append(opt);
                    }
                    $("#InputEnter").val($("#InputEnter").val().replace(inputmsg, data.data[0]));
                },
                error: function(jqXHR, textStatus, errorThrown) {
                    alert("Error  " + errorThrown);
                }
            });
        }
        // else{
        // alert("Only . , @ and , characters are allowed.");
        // }
    }
}