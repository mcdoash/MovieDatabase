//add sumbit listener
document.getElementById("new-review").addEventListener("submit", submitReview);


//send the new review to the server
function submitReview() {
    event.preventDefault();
    
    //turn formdata into object
    let data = new FormData(event.target);
    var review = {};
    
    data.forEach((value, key) => review[key] = value);
    if(review.summary && !review.text ||
      !review.summary && review.text) {
        alert("A full review must contain both a summary and a full review text.");
        return;
    }
    
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
        if(this.readyState == 4) {
            if(this.status == 201){
                alert("Successfully created review.")
                location.reload();
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
    }
    let href = window.location + "/reviews" 
	req.open("POST", href);
	req.setRequestHeader("Content-Type", "application/json");
	req.send(JSON.stringify(review));
}