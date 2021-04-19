//add input event listeners 
let personInput = document.getElementsByClassName("person");
for(let i=0; i<personInput.length; i++) {
    personInput[i].addEventListener("input", autofillPeople);
}

//add event listeners to close person list
let sections = document.getElementsByClassName("input-section");
for(let i=0; i<sections.length; i++) {
    sections[i].addEventListener("mouseleave", closeResults);
}


/*Check if any people match current input*/
function autofillPeople() {
    let input = this;
    let value = this.value.split(", ");
    value = value[value.length-1]; //get last
    
    let req = new XMLHttpRequest();
	req.onreadystatechange = function() {
		if(this.readyState == 4) {
            if(this.status == 200){
                showResults(input.parentElement, JSON.parse(this.responseText).results);
            }
            else {
                let error = JSON.parse(this.responseText).error;
                alert(error);
            }
        }
	}
	req.open("GET", "/people?matching=" + value);
	req.setRequestHeader("Content-Type", "application/json");
	req.send();
}

/*Show a list of all matching results*/
function showResults(parent, results) {
    //create result list element
    let resultList = document.createElement("div");
    resultList.classList.add("results");

    //append each result to list
    results.forEach(result => {
        let newItem = document.createElement("div");      
        newItem.classList.add("result");
        newItem.setAttribute("onClick", "setInput(this)");
        newItem.innerText = result;
        resultList.append(newItem);
    });
    //add result list to page
    parent.replaceChild(resultList, parent.childNodes[1]);
}

/*Set input value to selected result*/
function setInput(item) {
    //get array of people
    let input = item.parentElement.parentElement.childNodes[0];
    let inputVals = input.value.split(", ");
    
    if(inputVals.length == 1) {
        input.value = item.innerText;
    }
    //add all but last to new input value
    else { 
        let newInput = "";
        for (let i=0; i<inputVals.length-1; i++) {
            newInput += inputVals[i] + ", ";
        }

        newInput += item.innerText;
        input.value = newInput;
    }
    //clear all results and reset focus
    item.parentElement.innerHTML = ""; 
    input.focus();
}


/*Close result list when focus lost*/
function closeResults() {
    this.childNodes[1].innerHTML = "";
}
