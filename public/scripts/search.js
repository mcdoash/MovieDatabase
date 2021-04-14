//add submit event listener
document.getElementById("advanced-search").addEventListener("submit", submitSearch);

/*Redirect to page with search params*/
function submitSearch() {
    event.preventDefault();
    let params = new URLSearchParams();

    //add title to search params
    let title = event.target["title"].value;
    params.set("title", title);

    //add genres to search params
    let genres = event.target["genre"].value;
    genres = genres.split(", ");

    genres.forEach(genre => {
        params.append("genre", genre);
    });

    //add people to search params
    let people = event.target["person"].value;
    people = people.split(", ");

    people.forEach(person => {
        params.append("person", person);
    });

    //redirect to movie list with search params
    window.location.href = "/movies?" + params.toString();
}


/*Change search page*/
function goToPage(page) {
    let params = new URLSearchParams(window.location.search);
    params.set("page", page);
    window.location.href = "/movies?" + params.toString();
}