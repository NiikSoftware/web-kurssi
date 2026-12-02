// huhhuh koko imageviewer on tehty tekoälyllä (ja sitten poistettu kaikki turha) :D
const imageViewer = document.getElementById("image_viewer");
const imageViewerImage = document.getElementById("image_viewer_image");
let availables={}
let machinesLoaded = false;


// TODO Add focus to links in mobile opening and closing the dropdown



function openImageViewer(image) {
    imageViewerImage.src = image.src;
    imageViewerImage.alt = image.alt;
    imageViewer.showModal();
}

imageViewerImage.addEventListener("click", () => imageViewer.close());
imageViewer.addEventListener("click", event => {
    if (event.target === imageViewer) {
        imageViewer.close();
    }
});

document.getElementById("retry_machines").addEventListener("click", getMachines);

function updateFilteredEmptyMessage() {
    if (!machinesLoaded) {
        return;
    }

    const hasVisibleMachines = [...document.querySelectorAll("#list_main .list_item")]
        .some(item => item.style.display !== "none");
    const listingRetry = document.getElementById("listing_retry");

    if (hasVisibleMachines) {
        listingRetry.className = "hidden";
    } else {
        listingRetry.innerHTML = `<p>Lista on Tyhjä</p> <p>Kokeile toista hakua</p>`;
        listingRetry.className = "";
    }
}

// uuughhhh tää oli täysin copilotin homma mutta aika loppuu muuten
function applyMachineFilters() {
    const onlyAvailable = document.getElementById("only_available").checked;
    const selectedType = document.getElementById("sort_type").value.toLocaleLowerCase("fi-FI");
    const searchTerm = document.getElementById("sort_search").value.trim().toLocaleLowerCase("fi-FI");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    document.querySelectorAll("#list_main .list_item").forEach(item => {
        const availableFrom = new Date(availables[item.id] + "T00:00:00");
        const matchesType = !selectedType || item.dataset.type === selectedType;
        const matchesSearch = !searchTerm || item.textContent.toLocaleLowerCase("fi-FI").includes(searchTerm);
        const matchesAvailability = !onlyAvailable || availableFrom <= today;
        item.style.display = matchesType && matchesSearch && matchesAvailability ? "" : "none";
    });
    updateFilteredEmptyMessage();
}

document.getElementById("only_available").addEventListener("change", applyMachineFilters);
document.getElementById("sort_type").addEventListener("change", applyMachineFilters);
document.getElementById("sort_search").addEventListener("input", applyMachineFilters);
document.getElementById("sorter").addEventListener("submit", event => event.preventDefault());

async function getMachines() {
    document.getElementById("load_icon").className=""
    document.getElementById("listing_retry").className="hidden"
    try {
        const resp = await fetch("https://vectorsigma.org/briefer/api/v1/items?customer=8");

        if (resp.status == 429) {
            document.getElementById("load_icon").className="hidden"
            document.getElementById("listing_retry").className=""

            return
        }
        else if(resp.status !=200) {
            document.getElementById("load_icon").className="hidden"
            document.getElementById("listing_retry").className=""
            document.getElementById("listing_retry").innerHTML=`<p>Jokin meni pieleen!</p> <p>Palvelin vastasi virhe koodilla ${resp.status}</p> <button id="retry_machines">Yritä Uudelleen</button>`
            
            
        }
        else if(!resp.ok) {
            throw new Error(`Response status: ${resp.status}`);
        }
        
        

        // Build Objects
        const data = await resp.json();
        const listMain=document.getElementById("list_main")
        const imagePromises = [];

        if (data["items"] && data["items"].length > 0) {
            const sortType = document.getElementById("sort_type");
            const types = new Map();
            data["items"].forEach(item => {
                const type = item["type"];
                if (type) {
                    types.set(type.toLocaleLowerCase("fi-FI"), type);
                }
            });
            [...types.values()].sort((a, b) => a.localeCompare(b, "fi-FI")).forEach(type => {
                sortType.add(new Option(type.charAt(0).toLocaleUpperCase("fi-FI") + type.slice(1), type));
            });
        }

        if (data["items"]==undefined) {
            document.getElementById("load_icon").className="hidden"
            document.getElementById("listing_retry").className=""
            document.getElementById("listing_retry").innerHTML=`<p>Listan haku epäonnistui</p> <p>Otathan meihin yhteyttä.</p>`
            throw(`ERROR: data["items"]==undefined`)
        }
        else if(data["items"].length==0) {
            document.getElementById("load_icon").className="hidden"
            document.getElementById("listing_retry").className=""
            document.getElementById("listing_retry").innerHTML=`<p>Lista on Tyhjä</p> <p>Kokeile toista hakua</p>`
        }
        else {
            data["items"].forEach(el => {

                // <div class="list_item" id="ID">
                var _obj=document.createElement("div");
                _obj.className="list_item"
                _obj.id=el["id"]
                _obj.dataset.type=el["type"].toLocaleLowerCase("fi-FI")
                availables[el["id"]]=el["available_from"]

                _el=undefined
                _el2=undefined

                // <img alt="NAME" src="machines/ID.png">
                _el=document.createElement("img");
                _el.alt=el["name"]
                let usedPlaceholder = false;
                imagePromises.push(new Promise(resolve => {
                    _el.onload = resolve;
                    _el.onerror = function() {
                        if (usedPlaceholder) {
                            resolve();
                            return;
                        }

                        usedPlaceholder = true;
                        this.src = "machines/placeholder.jpg"; // Replaces missing images with placeholder
                    };
                }));
                _el.src="machines/"+el["id"]+".jpg"
                const machineImage = _el;
                machineImage.addEventListener("click", () => openImageViewer(machineImage));
                _obj.appendChild(_el)

                // <div class="list_item_name">NAME</div>
                _el=document.createElement("div")
                _el.className="list_item_name"
                _el.textContent = el["name"]
                _obj.appendChild(_el)

                // <div class="list_item_info">
                _el=document.createElement("div")
                _el.className="list_item_info"

                // <div>Tyyppi</div>
                _el2=document.createElement("div")
                _el2.textContent="Tyyppi"
                _el.appendChild(_el2)

                // <div>TYPE NAME</div>
                _el2=document.createElement("div")
                //_el2.style="color:black"
                _el2.textContent=el["type"].charAt(0).toUpperCase() + el["type"].slice(1) // hehee
                _el.appendChild(_el2)
                _obj.appendChild(_el)

                // <div class="list_item_info">
                _el=document.createElement("div")
                _el.className="list_item_info"

                // <div>Weight</div>
                _el2=document.createElement("div")
                _el2.textContent="Paino"
                _el.appendChild(_el2)

                // <div>WEIGHT Kg</div>
                _el2=document.createElement("div")
                _el2.textContent=el["weight_kg"]+" Kg"
                _el.appendChild(_el2)
                _obj.appendChild(_el)

                // <div class="list_item_footer">
                _el=document.createElement("div")
                _el.className="list_item_footer"

                // <div class="list_item_price">26,21€</div>
                _el2=document.createElement("div")
                _el2.className="list_item_price"
                _el2.textContent=el["price_day"]+"€"
                _el.appendChild(_el2)

                // <div class="list_item_price_perday">/Päivä</div>
                _el2=document.createElement("div")
                _el2.className="list_item_price_perday"
                _el2.textContent="/Päivä"
                _el.appendChild(_el2)

                // <div class="list_item_available">Varattu/vapaa</div>
                _el2=document.createElement("div")
                _el2.className="list_item_available"
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                const availableFrom = new Date(el["available_from"] + "T00:00:00")
                if(availableFrom <= today) {
                    _el2.textContent="Vapaa"
                }
                else {
                    _el2.innerHTML="Varattu\n"+availableFrom.toLocaleDateString("fi-FI")+" asti"
                }
                
                _el.appendChild(_el2)

                _obj.appendChild(_el)

                listMain.appendChild(_obj);
            });
            await Promise.all(imagePromises);
            machinesLoaded = true;
            applyMachineFilters();
            listMain.className = "";
            document.getElementById("load_icon").className="hidden"
        }
        
        
        
    } catch (error) {
        console.error(error);
        // Misc Errors
    }
}


getMachines()
