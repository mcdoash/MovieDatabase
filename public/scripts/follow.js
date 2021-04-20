//start or stop following a user or person
function changeFollowing(method, type, follower, followee) {
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4){
            if(this.status == 201) {
                alert("Successfully followed " + type + ".");
                location.reload();
            }
            else if(this.status == 200) {
                alert("Successfully unfollowed " + type + ".");
                location.reload();
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
	}
    let href = "/users/" + follower + "/followed"; 
    if(type == "person") {
        href += "People/";
    }
    else if(type == "user") {
        href += "Users/";
    }
    href += followee;
	req.open(method, href);
	req.send();
}