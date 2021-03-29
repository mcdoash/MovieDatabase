function stopFollowing(type, id) {
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4){
            if(this.status == 200) {
                alert("Successfully unfollowed " + type + ".");
                location.reload();
            }
            if(this.status == 401)
                alert("Non-Authorized Request");
            if(this.status == 404)
                alert("Invalid request");
            
		}
	}
    
    let href = window.location.href + "/followed";
    if(type === "user") 
        href += "users/"
    else if(type === "person")
        href += "people/"
    href += id;

	req.open("DELETE", href);
	req.send();
}