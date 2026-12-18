// 4.05 The Owner's Page
// Dana signs in here, sees every review, and approves new ones.

// Paste the same URL and key you used in script.js.
const SUPABASE_URL = "https://wrbzrxgpocfhymzoxexf.supabase.co";
const SUPABASE_KEY = "sb_publishable_te_akPhu-B19vKOD6cwjow_vjmhJ7a9";

// Dana's sign-in pass from Supabase. Empty until she signs in.
let token = "";

const signInCard = document.getElementById("signin-card");
const signInForm = document.getElementById("signin-form");
const signInMessage = document.getElementById("signin-message");
const ownerArea = document.getElementById("owner-area");
const signInButton = document.getElementById("signin-button");


// ----- Sign in -----

signInForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  // Step 2: send the email and password to Supabase. Save the token it sends back.
  signInButton.disabled = true;
  signInMessage.textContent = "";

  try {
    const response = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: document.getElementById("signin-email").value,
        password: document.getElementById("signin-password").value
      })
    });

    const data = await response.json();
    console.log(data);

    if (response.ok) {
      token = data.access_token;
      signInCard.hidden = true;
      ownerArea.hidden = false;
      loadAllReviews();
    } else {
      signInMessage.textContent = "Sign in failed. Check the email and password.";
    }
  } catch (error) {
    console.log(error);
    signInMessage.textContent = "Could not reach the server. Please try again.";
  } finally {
    signInButton.disabled = false;
  }

});



// ----- Get every review -----

async function loadAllReviews() {
  const list = document.getElementById("owner-list");

  try {
    // Read reviews with the same public API access as the menu page.
    const response = await fetch(SUPABASE_URL + "/rest/v1/reviews?select=*", {
      headers: {
        apikey: SUPABASE_KEY
      }
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Could not load reviews:", response.status, error);
      list.textContent = "Could not load reviews (" + response.status + ").";
      return;
    }

    const reviews = await response.json();
    if (!Array.isArray(reviews)) {
      console.error("Unexpected reviews response:", reviews);
      list.textContent = "The reviews response was not in the expected format.";
      return;
    }

    showReviews(reviews);
  } catch (error) {
    console.error("Could not connect to load reviews:", error);
    list.textContent = "Could not connect to load reviews. Check your connection and try again.";
  }
}


// ----- Approve one review -----

async function approveReview(review) {
  // Step 4: change approved to true for the matching review.
  const filters = new URLSearchParams({
    name: "eq." + review.name,
    comment: "eq." + review.comment,
    menu_item: "eq." + review.menu_item,
    rating: "eq." + review.rating,
    approved: "eq.false"
  });
  const response = await fetch(SUPABASE_URL + "/rest/v1/reviews?" + filters.toString(), {
    method: "PATCH",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify({ approved: true })
  });

  console.log("Status " + response.status);

  if (response.ok) {
    loadAllReviews();
  } else {
    document.getElementById("owner-list").textContent = "Could not approve the review.";
  }

}


// ----- Build the review cards (done for you) -----

function showReviews(reviews) {
  const list = document.getElementById("owner-list");
  list.textContent = "";

  if (reviews.length === 0) {
    list.textContent = "No reviews to show.";
    return;
  }

  for (let i = 0; i < reviews.length; i++) {
    const review = reviews[i];

    const card = document.createElement("div");
    card.className = "card mb-3";

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.className = "h5";
    title.textContent = review.menu_item + ": " + review.rating + " out of 5";

    const comment = document.createElement("p");
    comment.textContent = review.comment;

    const name = document.createElement("p");
    name.className = "text-muted";
    name.textContent = "- " + review.name;

    body.appendChild(title);
    body.appendChild(comment);
    body.appendChild(name);

    if (review.approved) {
      const status = document.createElement("p");
      status.className = "status-approved mb-0";
      status.textContent = "Approved: showing on the menu page";
      body.appendChild(status);
    } else {
      const status = document.createElement("p");
      status.className = "status-waiting";
      status.textContent = "Waiting for approval";
      body.appendChild(status);

      const approveButton = document.createElement("button");
      approveButton.className = "btn btn-jg";
      approveButton.textContent = "Approve";
      approveButton.addEventListener("click", function () {
        approveReview(review);
      });
      body.appendChild(approveButton);
    }

    card.appendChild(body);
    list.appendChild(card);
  }
}
