//add button event listeners
document.getElementById("login").addEventListener("click", loginRequest);
document.getElementById("register").addEventListener("click", loginRequest);

//submit a log in or register request
function loginRequest() {
    event.preventDefault();
    let username = document.forms["signin"]["username"].value;
    let password = document.forms["signin"]["password"].value;
    let data = {
        username: username, 
        password: password
    };

    let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            if(this.status == 200){
                window.location.href = "/";
            }
            if(this.status == 201){
                alert("Registration successful. Welcome " + username + "!")
                window.location.href = "/";
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
    }
    let href;
    if(this.id == "login") href = "/login";
    else if(this.id == "register") href = "/users";

	req.open("POST", href);
	req.setRequestHeader("Content-Type", "application/json");
	req.send(JSON.stringify(data));
}