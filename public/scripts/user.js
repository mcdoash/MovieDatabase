//change the user's type
function changeType(user) {
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4){
            if(this.status == 200) {
                alert("Successfully changed type.");
                location.reload();
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
	}
	req.open("PATCH", "/users/" + user);
	req.send();
}