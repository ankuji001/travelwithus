let currentBooking = {
  from: "",
  to: "",
  departDate: "",
  returnDate: "",
  passengers: 1,
  tripType: "round",
  cabin: "economy",
}

window.addEventListener("scroll", () => {
  const heroParallax = document.getElementById("heroParallax")
  const scrollPosition = window.scrollY

  // Move background image at 50% of scroll speed for smooth parallax effect
  if (heroParallax && scrollPosition < window.innerHeight) {
    heroParallax.style.transform = `translateY(${scrollPosition * 0.5}px)`
  }
})

// Updated greeting based on time of day
function updateGreeting() {
  const hour = new Date().getHours()
  let greeting = "Welcome! 👋"

  if (hour < 12) {
    greeting = "Good Morning! 🌅 Ready for an adventure?"
  } else if (hour < 18) {
    greeting = "Good Afternoon! 🌤️ Let's explore the world!"
  } else {
    greeting = "Good Evening! 🌙 Dream of your next trip?"
  }

  document.getElementById("greeting").textContent = greeting
}

// Smooth scroll to section
function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: "smooth" })
  }
}

window.addEventListener("load", () => {
  updateGreeting()
  const today = new Date().toISOString().split("T")[0]
  document.getElementById("departDate").setAttribute("min", today)
  document.getElementById("returnDate").setAttribute("min", today)
})

document.addEventListener("DOMContentLoaded", () => {
  const tripTypeSelect = document.getElementById("tripType")
  const returnDateGroup = document.getElementById("returnDateGroup")

  if (tripTypeSelect) {
    tripTypeSelect.addEventListener("change", function () {
      if (this.value === "oneway") {
        returnDateGroup.style.display = "none"
        document.getElementById("returnDate").removeAttribute("required")
      } else {
        returnDateGroup.style.display = "block"
        document.getElementById("returnDate").setAttribute("required", "required")
      }
    })
  }

  const bookingForm = document.getElementById("bookingForm")
  if (bookingForm) {
    bookingForm.addEventListener("submit", handleFlightSearch)
  }
})

function openBooking(from, to) {
  document.getElementById("from").value = from
  document.getElementById("to").value = to
  scrollToSection("booking")
}

function handleFlightSearch(event) {
  event.preventDefault()

  currentBooking = {
    from: document.getElementById("from").value,
    to: document.getElementById("to").value,
    departDate: document.getElementById("departDate").value,
    returnDate: document.getElementById("returnDate").value || "N/A",
    passengers: document.getElementById("passengers").value,
    tripType: document.getElementById("tripType").value,
    cabin: document.getElementById("cabin").value,
    promoCode: document.getElementById("promoCode").value,
  }

  // Validate dates
  if (currentBooking.tripType === "round" && currentBooking.departDate >= currentBooking.returnDate) {
    alert("Return date must be after departure date!")
    return
  }

  displayFlightResults()
}

function displayFlightResults() {
  const flights = generateFlights(currentBooking)
  let resultsHTML = ""

  flights.forEach((flight, index) => {
    resultsHTML += `
            <div class="flight-result-item">
                <h4>✈️ ${flight.airline}</h4>
                <p><strong>Route:</strong> ${currentBooking.from} → ${currentBooking.to}</p>
                <p><strong>Departure:</strong> ${flight.departure} | <strong>Arrival:</strong> ${flight.arrival}</p>
                <p><strong>Duration:</strong> ⏱️ ${flight.duration}</p>
                <p><strong>Class:</strong> ${currentBooking.cabin.charAt(0).toUpperCase() + currentBooking.cabin.slice(1)}</p>
                <p><strong>Price per Person:</strong> $${flight.price} | <strong>Total:</strong> $${flight.price * currentBooking.passengers}</p>
                <button class="btn btn-secondary" onclick="selectFlight(${index})">Select & Continue →</button>
            </div>
        `
  })

  document.getElementById("flightResults").innerHTML = resultsHTML
  document.getElementById("resultsModal").style.display = "block"
}

function generateFlights(booking) {
  const airlines = [
    { name: "AeroFly International", code: "AF" },
    { name: "SkyBridge Airways", code: "SB" },
    { name: "Global Wings", code: "GW" },
    { name: "Express Air", code: "EA" },
    { name: "United Skies", code: "US" },
  ]

  const basePrices = {
    "JFK-DEL": 499,
    "LAX-BOM": 549,
    "ORD-HYD": 599,
    "MIA-MAA": 649,
    "JFK-LHR": 299,
    "BOS-CDG": 349,
  }

  const cabinMultipliers = {
    economy: 1,
    business: 2.5,
    first: 4,
  }

  const route = `${booking.from.split("(")[1]?.replace(")", "") || "JFK"}-${booking.to.split("(")[1]?.replace(")", "") || "DEL"}`
  const basePrice = basePrices[route] || 499
  const multiplier = cabinMultipliers[booking.cabin] || 1

  const flights = []

  for (let i = 0; i < 5; i++) {
    const price = Math.round(basePrice * multiplier * (0.85 + Math.random() * 0.3))
    let finalPrice = price

    if (booking.promoCode === "HOLIDAY30") {
      finalPrice = Math.round(price * 0.7)
    }

    flights.push({
      airline: airlines[i].name,
      code: airlines[i].code,
      departure: `${String(8 + i).padStart(2, "0")}:${String(i * 12).padStart(2, "0")}`,
      arrival: `${String(20 + i).padStart(2, "0")}:${String(i * 12).padStart(2, "0")}`,
      duration: `${15 + i}h ${30 - i * 5}m`,
      price: finalPrice,
    })
  }

  return flights
}

function selectFlight(flightIndex) {
  const trips = document.getElementById("resultsModal").querySelectorAll(".flight-result-item")
  const selectedFlight = trips[flightIndex].querySelector("h4").textContent

  openBookingModal(selectedFlight)
  closeResultsModal()
}

function openBookingModal(flightName) {
  const summary = `
        <p><strong>✈️ Flight:</strong> ${flightName}</p>
        <p><strong>🗺️ Route:</strong> ${currentBooking.from} → ${currentBooking.to}</p>
        <p><strong>📅 Departure:</strong> ${currentBooking.departDate}</p>
        <p><strong>🔄 Return:</strong> ${currentBooking.returnDate}</p>
        <p><strong>👥 Passengers:</strong> ${currentBooking.passengers}</p>
        <p><strong>💺 Class:</strong> ${currentBooking.cabin}</p>
    `

  document.getElementById("bookingSummary").innerHTML = summary

  // Generate improved passenger fields with better styling
  let passengerFieldsHTML = ""
  for (let i = 1; i <= Number.parseInt(currentBooking.passengers); i++) {
    passengerFieldsHTML += `
            <div class="passenger-card">
                <h4>Passenger ${i}</h4>
                <input type="text" placeholder="Full Name (e.g., John Smith)" required>
                <input type="text" placeholder="Passport Number (e.g., A12345678)" required>
                <input type="date" placeholder="Date of Birth" required>
                <input type="text" placeholder="Nationality (e.g., American)" required>
            </div>
        `
  }

  const fields = document.getElementById("passengerFields")
  if (fields) {
    fields.innerHTML = passengerFieldsHTML
  }

  document.getElementById("bookingModal").style.display = "block"
}

function handleBookingSubmit(event) {
  event.preventDefault()

  // Collect form data properly
  const fullName = document.getElementById("fullName").value
  const email = document.getElementById("email").value
  const phone = document.getElementById("phone").value
  const address = document.getElementById("address").value
  const paymentMethod = document.getElementById("paymentMethod").value

  const confirmation = `
╔════════════════════════════════════════╗
║     ✈️ BOOKING CONFIRMATION ✈️         ║
╚════════════════════════════════════════╝

FLIGHT DETAILS
──────────────────────────────────────────
Route: ${currentBooking.from} → ${currentBooking.to}
Departure: ${currentBooking.departDate}
Return: ${currentBooking.returnDate}
Passengers: ${currentBooking.passengers}
Class: ${currentBooking.cabin.toUpperCase()}
Trip Type: ${currentBooking.tripType}

PASSENGER INFORMATION
──────────────────────────────────────────
Name: ${fullName}
Email: ${email}
Phone: ${phone}
Address: ${address}

PAYMENT METHOD
──────────────────────────────────────────
Method: ${paymentMethod.toUpperCase()}

Booking Reference: ${generateBookingReference()}

✅ Your booking has been confirmed!
📧 A confirmation email has been sent to ${email}

Thank you for choosing TravelDeals! 🙏
    `

  alert(confirmation)
  closeModal()
  document.getElementById("bookingForm").reset()
  document.getElementById("passengerForm").reset()
}

function generateBookingReference() {
  return "TD" + Date.now().toString().slice(-8).toUpperCase()
}

// Close booking modal
function closeModal() {
  document.getElementById("bookingModal").style.display = "none"
}

// Close results modal
function closeResultsModal() {
  document.getElementById("resultsModal").style.display = "none"
}

window.addEventListener("click", (event) => {
  const bookingModal = document.getElementById("bookingModal")
  const resultsModal = document.getElementById("resultsModal")

  if (event.target === bookingModal) {
    bookingModal.style.display = "none"
  }
  if (event.target === resultsModal) {
    resultsModal.style.display = "none"
  }
})
