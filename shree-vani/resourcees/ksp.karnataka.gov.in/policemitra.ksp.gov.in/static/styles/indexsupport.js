document.addEventListener('contextmenu', event => event.preventDefault());

document.onkeydown = function(e) {
    if (e.keyCode == 123) {
        return false;
    }
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) {
        return false;
    }
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'J'.charCodeAt(0)) {
        return false;
    }
    if (e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) {
        return false;
    }
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'C'.charCodeAt(0)) {
        return false;
    }
}

var arrowFlag = true;
var currentLanguage = "en-IN";
const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
];

var accordCount = 0;
nwStatus = true;
var feedbackState = "NONE";

var client_latitude = 0;
var client_longitude = 0;
var deferredRes = "";
var deferredReq = "";
var deferredResId = "";
var idleTimeInMS = 3 * 60 * 1000;
var likeBtnPrefix = "like_";
var dislikeBtnPrefix = "dislike_";
var internalId = 0;

var voiceBtn = null;

$.ajaxSetup({
    headers: {
        "x-timestamp": (Date.now() / 1000) | 0
    }
});



function updateMessageFeedback(responseId, status) {
    const json = JSON.stringify({
        responseid: responseId,
        feedback: status
    });
    return $.ajax({
        type: "POST",
        url: "/chatbot/perMsgFeedback",
        timeout: 10000,
        data: json,
        dataType: "json",
        contentType: "application/json",
        success: function(result) {
            console.log("Feedback updated successfully:", result);
            return result;
        },
        error: function(XMLHttpRequest, textStatus, errorThrown) {
            console.error("Error in feedback update:", textStatus, errorThrown);
            return {
                success: false
            };
        }
    });
}


const tabClick = function() {
    onTabClick(this.id);
};

function subTabClick() {
    tabid = subTabMenu2TabMenuId(this.id);
    if (tabid) {
        onTabClick(tabid);
    }
}

function subTabMenu2TabMenuId(submenuid) {
    tabid = "";
    switch (submenuid) {
        case "sm_idtraffic":
            tabid = "idtraffic";
            break;
        case "sm_idcybercrime":
            tabid = "idcybercrime";
            break;
        case "sm_idwomen":
            tabid = "idwomen";
            break;
        case "sm_idsrcitizen":
            tabid = "idsrcitizen";
            break;
        case "sm_idnuisance":
            tabid = "idnuisance";
            break;
        default:
            console.error("Wrong tabid selected");
            break;
    }
    return tabid;
}


function likeClick(clicked_id) {
    var resId = clicked_id.substring(likeBtnPrefix.length);
    // Optimistically update the UI using the correct image URLs
    document.getElementById(dislikeBtnPrefix + resId).innerHTML = "<img src='" + defaultDislikeImageUrl + "' class='likeicon' alt='' style='width: 18px;'>";
    document.getElementById(clicked_id).innerHTML = "<img src='" + likeImageUrl + "' alt='' class='likeicon' style='width: 20px;'>";
    // Send feedback to the backend
    updateMessageFeedback(resId, 1)
        .then(response => {
            if (!response.success) {
                // Revert UI on failure
                revertIcons(resId);
            }
        })
        .catch(err => {
            // Handle error case
            console.error('Error:', err);
            revertIcons(resId);
        });
}

function dislikeClick(clicked_id) {
    var resId = clicked_id.substring(dislikeBtnPrefix.length);
    // Optimistically update the UI using the correct image URLs
    document.getElementById(likeBtnPrefix + resId).innerHTML = "<img src='" + defaultLikeImageUrl + "' class='likeicon' alt='' style='width: 20px;'>";
    document.getElementById(clicked_id).innerHTML = "<img src='" + dislikeImageUrl + "' class='likeicon' alt='' style='width: 18px;'>";
    // Send feedback to the backend
    updateMessageFeedback(resId, 0)
        .then(response => {
            if (!response.success) {
                // Revert UI on failure
                revertIcons(resId);
            }
        })
        .catch(err => {
            // Handle error case
            console.error('Error:', err);
            revertIcons(resId);
        });
}

function revertIcons(resId) {
    document.getElementById(likeBtnPrefix + resId).innerHTML = "<img src='" + defaultLikeImageUrl + "' class='likeicon' alt='' style='width: 20px;'>";
    document.getElementById(dislikeBtnPrefix + resId).innerHTML = "<img src='" + defaultDislikeImageUrl + "' class='likeicon' alt='' style='width: 18px;'>";
}

function scrollDown(lastuppixel = 0) {
    var xH = chatWindow.scrollHeight;
    chatWindow.scrollTo(0, xH - lastuppixel);
}

function updateNetworkStatus(status) {
    if (nwStatus == true && status == false) {
        nwStatus = false;
    } else if (nwStatus == false && status == true) {
        nwStatus = true;
    }
}

function onTabClick(tab_id_str) {
    strtosend =
        '{ "querytype": "TAB_SEARCH", "search_ques_id":"' + tab_id_str + '","language":"' + currentLanguage + '"}';
    const json = (function(raw) {
        try {
            return JSON.parse(raw);
        } catch (err) {
            return false;
        }
    })(strtosend);
    if (json == false) {
        console.log("Wrong JSON:" + json);
        return;
    }
    console.log("Tab search json : ", strtosend);
    $.ajax({
        type: "POST",
        url: "/chatbot/getchatresponse",
        timeout: 10000,
        data: JSON.stringify(json),
        dataType: "json",
        contentType: "application/json",
        success: function(result) {
            var xH = chatWindow.scrollHeight;
            updateNetworkStatus(true);
            id = "p_" + tab_id_str;

            $("#response").append(
                '<h4 class="bot-element bot_background" style="color: black; margin: 10px 0px 0px 4px; font-weight: 350; font-size: 17px;">' +
                document.getElementById(id).innerHTML +
                "</h4>"
            );

            $("#response").append(
                '<div class="bot-element" id="accordion_' +
                accordCount +
                '" style="margin: 21px 0px 0px 4px;"></div>'
            );

            let reqQ = result.subQuestions[0];
            for (var key in reqQ) {
                var accordAns = reqQ[key][1];
                accordAns = accordAns.replace("@location", "");
                $("#accordion_" + accordCount).append(
                    '<div class = "card mb-2 " style="border-color: #8D8392"><div class = "card-header bot-generalfont"><a class = "collapsed card-link" data-toggle = "collapse" href = "#' +
                    key +
                    '">' +
                    reqQ[key][0] +
                    ' </a></div><div id = "' +
                    key +
                    '" class = "collapse" data-parent = "#accordion_' +
                    accordCount +
                    '"> <div class = "card-body small text-justify bot-generalfont" style="color:#363535;"> ' +
                    accordAns +
                    "</div> </div></div>"
                );
            }
            accordCount = accordCount + 1;
            chatWindow.scrollTo(0, xH - 30);
        },
        error: function(XMLHttpRequest, textStatus, errorThrown) {
            // if (XMLHttpRequest.readyState == 4) {
            //       // HTTP error (can be checked by XMLHttpRequest.status and XMLHttpRequest.statusText)
            //       updateNetworkStatus(true);
            //   }
            //   else if (XMLHttpRequest.readyState == 0) {
            //       // Network error (i.e. connection refused, access denied due to CORS, etc.)

            //   }
            //   else {
            //       // something weird is happening
            //   }
            updateNetworkStatus(false);
            scrollDown();
        }
    });
}


function submitQuestion(x) {
    console.log("Question click itd :", x);

    if (currentLanguage != "en-IN") {
        fetchTranslatedData(document.getElementById(x + "_autoQ").innerText)
    } else {
        askQuestion(document.getElementById(x + "_autoQ").innerText, "");
    }

    //askQuestion(document.getElementById(x+"_autoQ").innerText, document.getElementById(x+"_autoQ").innerText);
}

function voiceBtnAnim(flag) {
    if (voiceBtn == null)
        console.log("voice btn is null")
    if (flag) {
        voiceBtn.style.borderStyle = "solid";
        voiceBtn.style.borderColor = "red";
        voiceBtn.style.animation = "mynewmove 2s infinite";
    } else {
        voiceBtn.style.removeProperty("border-style");
        voiceBtn.style.removeProperty("border-color");
        voiceBtn.style.removeProperty("animation");
    }
}

var final_transcript = "";

function startVoiceDictation() {
    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new webkitSpeechRecognition();
    var recognizing = false;
    var start_timestamp;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = currentLanguage;

    recognition.start();

    recognition.onstart = function() {
        recognizing = true;
        voiceBtnAnim(true);
    };
    recognition.onend = function() {
        recognizing = false;
        voiceBtnAnim(false);
        recognition.stop();
    };
    if (document.getElementById("textAreaExample").value == "") {
        final_transcript = "";
    }
    if (final_transcript) {
        final_transcript += " ";
    }

    recognition.onresult = function(event) {
        var interim_transcript = "";
        if (typeof event.results == "undefined") {
            recognition.onend = null;
            recognition.stop();
            voiceBtnAnim(false);
            return;
        }
        isVoiceMsg = true;

        for (var i = event.resultIndex; i < event.results.length; ++i) {

            if (event.results[i].isFinal) {
                final_transcript += event.results[i][0].transcript;
                document.getElementById(
                    "textAreaExample"
                ).value = final_transcript;
                //console.log("Final Str : ",event.results[i][0].transcript);
            } else {
                interim_transcript += event.results[i][0].transcript;
                document.getElementById(
                    "textAreaExample"
                ).value = interim_transcript;
                //console.log("Interim Str : ",event.results[i][0].transcript);
            }
        }

        //submitForm();
    };

    recognition.onerror = function(event) {
        console.log(event.error)
        if (event.error == "no-speech") {
            console.log("No Speech found");
        } else {
            console.log("SpeechRecognition error found");
        }

        recognition.stop();
    };
}



function getLanguageCode(language) {
    var code = "en-IN";
    switch (language) {
        case "Hindi":
            code = "hi-IN";
            break;
        case "English":
            code = "en-IN";
            break;
        case "ಕನ್ನಡ":
            code = "kn-IN";
            break;
        default:
            code = "en-IN";
    }
    return code;
}



function logout() {
    console.log("You are now logged out.");
    var res = ""
    if (currentLanguage == "kn-IN") {
        res = "ನಮಸ್ತೆ ! ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ"
    } else {
        res = "Hi ! How may I help you";
    }
    botResponse(res, internalId++, true, false);

}

function showWelcomeMsg() {
    addTypingIcon();
    var res =
        "Namaste &#128591; !<br> Welcome to Karnataka Police Chatbot<br><br> How may I help you";
    setTimeout(function() {
        botResponse(res, internalId++, false, false)
    }, 2000);

}

let startInactivityTimer = function() {
    let time;
    window.onload = resetTimer;
    //document.onmousemove = resetTimer;
    document.onkeypress = resetTimer;
    document.onClick = resetTimer;

    function resetTimer() {
        clearTimeout(time);
        time = setTimeout(logout, idleTimeInMS);
    }
};

jQuery(document).ready(function() {
    chatWindow = document.getElementById("response");
    document.getElementById("idtraffic").onclick = tabClick;
    document.getElementById("idcybercrime").onclick = tabClick;
    document.getElementById("idwomen").onclick = tabClick;
    document.getElementById("idsrcitizen").onclick = tabClick;
    document.getElementById("idnuisance").onclick = tabClick;
    document.getElementById("idfeedback").onclick = showFeedback;

    document.getElementById("sm_idtraffic").onclick = subTabClick;
    document.getElementById("sm_idcybercrime").onclick = subTabClick;
    document.getElementById("sm_idwomen").onclick = subTabClick;
    document.getElementById("sm_idsrcitizen").onclick = subTabClick;
    document.getElementById("sm_idnuisance").onclick = subTabClick;
    document.getElementById("sm_idfeedback").onclick = showFeedback;

    document.onkeydown = function() {
        if (window.event.keyCode == "13") {
            submitForm();
        }
    };

    $("#submit-button").click(function(e) {
        e.preventDefault();
        submitForm();
        //getLocation();
    });
    voiceBtn = document.getElementById("voicebtn");
    startInactivityTimer();
    showWelcomeMsg();

});

function showFeedback() {
    console.log("-------- Entered showFeedback() -----------")
    document.getElementById("name").value = "";
    document.getElementById("contactno").value = "";
    document.getElementById("comment").value = "";
    $("#feedbackModal").modal("show");
}

function closeBot(isMinimize) {
    console.log("------------ Entered closeBot() ---------")
    console.log("------------ isMinimize ---------", isMinimize)
    isChatBotClose = isMinimize;
    if (document.getElementById("banner_video")) {
        document.getElementById("banner_video").pause();
    }
    console.log("------------ isMinimize2 ---------", isMinimize)
    if (isMinimize == false) {
        clearConversation();
    }
    // message = "close";
    window.parent.postMessage("close", "*");
}

function feedbacksubmit() {
    console.log("-------- Entered feedbacksubmit() -------------")
    if (isChatBotClose) {
        console.log("------ isChatBotClose-----: ", isChatBotClose)
        closeBot(false);
    }
    console.log("------ After isChatBotClose if condition-------")
    strtosend =
        '{ "ipaddress":"' +
        $("#name").val() +
        '", "name":"' +
        $("#name").val() +
        '", "contact":"' +
        $("#contactno").val() +
        '", "comment":"' +
        $("#comment").val() +
        '", "likestatus":"' +
        feedbackState +
        '"}';
    const json = (function(raw) {
        try {
            return JSON.parse(raw);
        } catch (err) {
            return false;
        }
    })(strtosend);
    if (json == false) {
        console.log("Wrong JSON:" + strtosend);
        return;
    }
    console.log("Correct JSON:" + json);
    $.ajax({
        type: "POST",
        url: "/chatbot/submitfeedback",
        timeout: 10000,
        data: JSON.stringify(json),
        dataType: "json",
        contentType: "application/json",
        success: function(result) {
            if (result == true) {
                console.log("Feedback submitted");
                $("#feedbackModal").modal("hide");
            } else {
                console.log("Feedback fail to submit");
                $("#feedbackModal").modal("hide");
                closeBot(isMinimize);
            }

        },
        error: function(XMLHttpRequest, textStatus, errorThrown) {
            $("#feedbackModal").modal("hide");
        }
    });

}

function feedbackClose() {
    if (isChatBotClose) {
        closeBot(false);
    }
}

function getCurrentDateTime() {
    const d = new Date();
    var hours = d.getHours();
    var minutes = d.getMinutes();
    var ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? "0" + minutes : minutes;
    var strTime = hours + ":" + minutes + " " + ampm;
    var strDateTime =
        d.getDate() + " " + months[d.getMonth()] + " " + strTime;
    return strDateTime;
}

function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition, showError);
    } else {
        console.log("Geolocation is not supported by this browser.");
    }
}

function showPosition(position) {
    client_latitude = position.coords.latitude;
    client_longitude = position.coords.longitude;
    reqNearCenter(deferredRes, deferredResId, deferredCategoryType);
    console.log(
        "Latitude: " +
        position.coords.latitude +
        "<br>Longitude: " +
        position.coords.longitude
    );
}


$(function() {
    $("#textAreaExample").autocomplete({
        source: function(request, response) {
            const json = {
                "string": request.term
            };

            $.ajax({
                type: "POST",
                url: "/chatbot/searchAutocomplete", // Updated to your Flask route
                dataType: "json",
                data: JSON.stringify(json),
                contentType: "application/json",
                success: function(data) {
                    if (data.hasOwnProperty("success") == true) {
                        response(
                            $.map(data.data, function(item) {
                                var labelStr = "🔍  ";
                                if (item.length > 40) {
                                    labelStr += item.substr(0, 40) + "...";
                                } else {
                                    labelStr += item;
                                }
                                return {
                                    label: labelStr,
                                    value: item
                                };
                            })
                        );
                    } else {
                        console.log("Error while fetching suggestion");
                    }
                }
            });
        },
        minLength: 3,
        select: function(event, ui) {
            event.preventDefault();
            $("#textAreaExample").val(ui.item.value);
        },
        open: function() {
            // Your open function
        },
        close: function() {
            // Your close function
        }
    }).keyup(function(e) {
        if (e.which === 13) {
            $("#textAreaExample").autocomplete({
                disabled: true
            });
        }
        if (event.keyCode !== 13) {
            $("#textAreaExample").autocomplete({
                disabled: false
            });
        }
    });

    $("#textAreaExample").autocomplete("option", "position", {
        my: "left bottom",
        at: "left top"
    });
});


// $(function () {
//   $("#textAreaExample").autocomplete({
//     source: function (request, response) {
//       strtosend = '{"string":"' + request.term + '"}';
//       const json = (function (raw) {
//         try {
//           return JSON.parse(raw);
//         } catch (err) {
//           return false;
//         }
//       })(strtosend);
//       if (json == false) {
//         console.log("Wrong JSON:" + json);
//         return;
//       }
//       $.ajax({
//         type: "POST",
//         url: "https://qa-smartsecure.herokuapp.com/api/searchChatbotQA",
//         dataType: "json",
//         data: JSON.stringify(json),
//         contentType: "application/json",
//         success: function (data) {
//           //console.log(data);
//           if (data.hasOwnProperty("success") == true) {
//             if (data.data.length > 0) {
//               response(
//                 $.map(data.data.slice(0, 5), function (item) {
//                   var labelStr = "🔍  ";
//                   if (item.stringName.length > 40) {
//                     labelStr += item.stringName.substr(0, 40) + "...";
//                   }
//                   else {
//                     labelStr += item.stringName;
//                   }
//                   return {
//                     label: labelStr,
//                     value: item.stringName
//                   };
//                 })
//               );
//             } else {
//               //console.log("No suggestion");
//             }
//           } else {
//             console.log("Error while fetching suggetion");
//           }
//         }
//       });
//     },
//     minLength: 3,
//     select: function (event, ui) {
//       event.preventDefault();
//       //console.log("event displayed :",ui.item.label);
//       $("#textAreaExample").val(ui.item.value);
//     },
//     open: function () {
//       //console.log("openFunction ");
//       //$( this ).removeClass( "ui-corner-all" ).addClass( "ui-corner-top" );
//     },
//     close: function () {
//       //console.log("closeFunction");
//       //$( this ).removeClass( "ui-corner-top" ).addClass( "ui-corner-all" );
//     }
//   }).keyup(function (e) {
//     if (e.which === 13) {
//       $("#textAreaExample").autocomplete({
//         disabled: true
//       });
//     }
//     if (event.keyCode !== 13) {
//       $("#textAreaExample").autocomplete({
//         disabled: false
//       });
//     }

//   });

//   $("#textAreaExample").autocomplete("option", "position", {
//     my: "left bottom",
//     at: "left top"
//   });
// });

function clearConversation() {
    console.log("------ Entered clearConversation() ----------")
    const elements = document.getElementsByClassName("bot-element");

    while (elements.length > 0) {
        elements[0].parentNode.removeChild(elements[0]);
    }
}

var isChatBotClose = false;

function closeConversation() {
    console.log("---- Enetered closeConversation() -----------")
    isChatBotClose = true;
    showFeedback();
}

function minimizeConversation() {
    closeBot(true);
}

function likefeedback() {
    feedbackState = "LIKE";
    document.getElementById("likefeedbackicon").style.border = "3px solid green";
    document.getElementById("dislikefeedbackicon").style.border = "none";

}

function dislikefeedback() {
    feedbackState = "DISLIKE";
    document.getElementById("dislikefeedbackicon").style.border = "3px solid green";
    document.getElementById("likefeedbackicon").style.border = "none";

}

function displayComment() {
    if (document.getElementById("commentsection").style.display == "block") {
        document.getElementById("commentsection").style.display = "none";
        if (currentLanguage == "kn-IN") {
            document.getElementById("commentText").innerHTML = "ಕಾಮೆಂಟ್ಗಳನ್ನು ಸೇರಿಸಿ >>"
        } else {
            document.getElementById("commentText").innerHTML = "Add Comment >>";
        }
    } else {
        document.getElementById("commentsection").style.display = "block";
        if (currentLanguage == "kn-IN") {
            document.getElementById("commentText").innerHTML = "ಕಾಮೆಂಟ್‌ಗಳನ್ನು ಮರೆಮಾಡಿ <<"
        } else {
            document.getElementById("commentText").innerHTML = "Hide comment <<";
        }
    }
}