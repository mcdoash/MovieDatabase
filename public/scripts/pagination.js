//change page for pagination
function goToPage(page) {
    let params = new URLSearchParams(window.location.search);
    params.set("page", page);
    window.location.href = "/movies?" + params.toString();
}