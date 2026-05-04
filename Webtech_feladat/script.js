const neptun = "GTH8WJ";

const BASE_URL = `https://iit-playground.arondev.hu/api/${neptun}/car`;

const loadBtn = document.getElementById("loadBtn");
const carList = document.getElementById("carList");
const form = document.getElementById("carForm");
const message = document.getElementById("message");

let editId = null;

loadBtn.addEventListener("click", loadCars);

function loadCars() {
    fetch(BASE_URL)
        .then(res => res.json())
        .then(data => {
            carList.innerHTML = "";

            data.forEach(car => {
                const li = document.createElement("li");

                li.innerHTML = `
                    <span class="carText">
                        ${car.brand} ${car.model} (${car.fuelUse.toFixed(1)}L)
                    </span>
                    <div>
                        <button class="editBtn">✏️</button>
                        <button class="deleteBtn">❌</button>
                    </div>
                `;

                li.querySelector(".carText").onclick = () => showDetails(car);

                li.querySelector(".deleteBtn").onclick = () => deleteCar(car.id);

                li.querySelector(".editBtn").onclick = () => fillForm(car);

                carList.appendChild(li);
            });
        })
        .catch(() => showError("Hiba a lekérésnél"));
}

function showDetails(car) {
    alert(`
Márka: ${car.brand}
Modell: ${car.model}
Fogyasztás: ${car.fuelUse} L
Tulajdonos: ${car.owner}
Dátum: ${car.dayOfCommission}
Elektromos: ${car.electric ? "Igen" : "Nem"}
    `);
}

function validateCar(car) {
    if (car.brand.length < 2) return "A márka túl rövid!";
    if (car.model.length < 1) return "A modell kötelező!";
    if (!car.owner.includes(" ")) return "A tulajdonos neve tartalmazzon szóközt!";
    if (!car.dayOfCommission) return "Dátum kötelező!";

    if (!car.electric && car.fuelUse <= 0) return "A fogyasztás legyen > 0!";
    if (car.electric && car.fuelUse !== 0) return "Elektromos autónál 0 kell!";

    return null;
}

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const car = {
        brand: document.getElementById("brand").value.trim(),
        model: document.getElementById("model").value.trim(),
        fuelUse: parseFloat(document.getElementById("fuelUse").value),
        owner: document.getElementById("owner").value.trim(),
        dayOfCommission: document.getElementById("dayOfCommission").value,
        electric: document.getElementById("electric").checked
    };

    const error = validateCar(car);
    if (error) {
        showError(error);
        return;
    }

    if (editId === null) {
        createCar(car);
    } else {
        updateCar(car);
    }
});

//Create
function createCar(car) {
    fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(car)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success === false) {
            showError(data.message);
            return;
        }

        loadCars();
        form.reset();
        showSuccess("Autó létrehozva!");
    })
    .catch(() => showError("Szerver hiba létrehozáskor"));
}

//Update
function updateCar(car) {
    fetch(BASE_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editId, ...car })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success === false) {
            showError(data.message);
            return;
        }

        editId = null;
        form.reset();
        loadCars();
        showSuccess("Autó frissítve!");
    })
    .catch(() => showError("Szerver hiba frissítéskor"));
}

function deleteCar(id) {
    if (!confirm("Biztos törlöd ezt az autót?")) return;

    fetch(`${BASE_URL}/${id}`, {
        method: "DELETE"
    })
    .then(() => {
        loadCars();
        showSuccess("Törölve!");
    })
    .catch(() => showError("Szerver hiba törléskor"));
}

function fillForm(car) {
    document.getElementById("brand").value = car.brand;
    document.getElementById("model").value = car.model;
    document.getElementById("fuelUse").value = car.fuelUse.toFixed(1);
    document.getElementById("owner").value = car.owner;
    document.getElementById("dayOfCommission").value = car.dayOfCommission;
    document.getElementById("electric").checked = car.electric;

    editId = car.id;

    showSuccess("Szerkesztési mód!");
}

//Elektromos logika
document.getElementById("electric").addEventListener("change", function() {
    const fuelInput = document.getElementById("fuelUse");

    if (this.checked) {
        fuelInput.value = 0;
        fuelInput.disabled = true;
    } else {
        fuelInput.disabled = false;
    }
});

function showError(msg) {
    message.style.color = "red";
    message.textContent = msg;
}

function showSuccess(msg) {
    message.style.color = "green";
    message.textContent = msg;
}