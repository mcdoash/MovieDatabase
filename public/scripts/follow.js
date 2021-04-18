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
            if(this.status == 401) {
                alert("Non-Authorized Request. Please log in to continue.");
            }
            if(this.status == 404) {
                alert("Invalid Request.");
            }
            if(this.status == 500) {
                alert("Server Error.");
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
    console.log(href);
    href += followee;
	req.open(method, href);
	req.send();
}