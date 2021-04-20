//set event listeners for dismiss alert buttons
let dismissBtns = document.getElementsByClassName("dismiss");
for (let i=0; i<dismissBtns.length; i++) {
    dismissBtns[i].addEventListener("click", dismissAlert);
}


//remove an alert
function dismissAlert() {
    let alertID = this.id;

    let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            if(this.status == 200){
                location.reload();
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
    }
    let href = "/users/" + userID + "/alerts/" + alertID;
	req.open("DELETE", href);
	req.send();
}