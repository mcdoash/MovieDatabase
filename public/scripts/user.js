function changeType(user) {
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4){
            if(this.status == 200) {
                alert("Successfully changed type.");
                location.reload();
            }
            if(this.status == 401)
                alert("Non-Authorized Request. Please log in to continue.");
            if(this.status == 404)
                alert("Invalid Request.");
            if(this.status == 500)
                alert("Server Error.");
		}
	}
	req.open("PATCH", "/users/" + user);
	req.send();
}