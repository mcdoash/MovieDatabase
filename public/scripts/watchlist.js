//add or remove a movie from the watch list
function changeList(type, movie, user) {
	let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4){
            if(this.status == 201) {
                alert("Successfully added movie to watchlist.");
                location.reload();
            }
            else if(this.status == 200) {
                alert("Successfully removed movie from watchlist.");
                location.reload();
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
		}
	}
    let href = "/users/" + user + "/watchlist/" + movie; 
	req.open(type, href);
	req.send();
}