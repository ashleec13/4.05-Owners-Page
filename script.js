// Juniper & Grain menu page: reviews (4.03) and the review form (4.04).
// Finished in 4.04. Today's work is in owner.js.

// Step 1: paste your Project URL and publishable key (same as 4.04).
const SUPABASE_URL = "https://wrbzrxgpocfhymzoxexf.supabase.co";
const SUPABASE_KEY = "sb_publishable_te_akPhu-B19vKOD6cwjow_vjmhJ7a9";


// ----- Show the reviews (finished in 4.03) -----

async function loadReviews() {
  const list = document.getElementById("review-list");

  const response = await fetch(SUPABASE_URL + "/rest/v1/reviews?select=*&approved=eq.true", {
    headers: {
      apikey: SUPABASE_KEY
    }
  });

  if (!response.ok) {
    list.textContent = "Could not load reviews. Check your URL and key.";
    console.log("Error " + response.status);
    return;
  }

  const reviews = await response.json();
  console.log(reviews);

  list.textContent = "";

  if (reviews.length === 0) {
    list.textContent = "No reviews yet.";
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
    name.className = "text-muted mb-0";
    name.textContent = "- " + review.name;

    body.appendChild(title);
    body.appendChild(comment);
    body.appendChild(name);

    // Only show the owner's reply if there is one.
    const ownerReply = review.ownerReply || review.owner_reply;
    if (ownerReply) {
      const reply = document.createElement("p");
      reply.className = "owner-reply";
      reply.textContent = "Juniper & Grain: " +
        ownerReply;
      body.appendChild(reply);
    }

    card.appendChild(body);
    list.appendChild(card);
  }
}

loadReviews();


// ----- Post a review (finished in 4.04) -----

const form = document.getElementById("review-form");
const button = document.getElementById("review-button");
const message = document.getElementById("review-message");

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  // Lock the button so the review only posts once.
  button.disabled = true;
  message.textContent = "Sending...";

  // Put the form values in an object and send it to Supabase.
  const newReview = {
    name: document.getElementById("review-name").value,
    menu_item: document.getElementById("review-item").value,
    rating: Number(document.getElementById("review-rating").value),
    comment: document.getElementById("review-comment").value
  };
  console.log(newReview);

  const response = await fetch(SUPABASE_URL + "/rest/v1/reviews", {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(newReview)
  });

  console.log("Status " + response.status);

  if (response.ok) {
    message.textContent = "Thanks! Your review will show after the owner approves it.";
    form.reset();
  } else {
    const error = await response.json();
    console.log(error);
    message.textContent = "Sorry, your review did not post. Try again.";
  }

  // Unlock the button.
  button.disabled = false;
});
