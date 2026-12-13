document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const cancelActivitySelect = document.getElementById("cancel-activity");
  const signupForm = document.getElementById("signup-form");
  const cancelForm = document.getElementById("cancel-form");
  const messageDiv = document.getElementById("message");
  const cancelMessageDiv = document.getElementById("cancel-message");

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft =
          details.max_participants - details.participant_count;

        // Show participant count without exposing email addresses
        const participantInfo =
          details.participant_count > 0
            ? `<p><strong>Participants:</strong> ${details.participant_count} student(s) registered</p>`
            : `<p><em>No participants yet</em></p>`;

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> ${spotsLeft} spots left</p>
          <div class="participants-container">
            ${participantInfo}
          </div>
        `;

        activitiesList.appendChild(activityCard);

        // Add option to signup dropdown
        const signupOption = document.createElement("option");
        signupOption.value = name;
        signupOption.textContent = name;
        activitySelect.appendChild(signupOption);

        // Add option to cancel dropdown
        const cancelOption = document.createElement("option");
        cancelOption.value = name;
        cancelOption.textContent = name;
        cancelActivitySelect.appendChild(cancelOption);
      });
    } catch (error) {
      activitiesList.innerHTML =
        "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle cancellation functionality
  async function handleCancel(event) {
    event.preventDefault();

    const email = document.getElementById("cancel-email").value;
    const activity = document.getElementById("cancel-activity").value;

    if (!email || !activity) {
      cancelMessageDiv.textContent = "Please fill in all fields";
      cancelMessageDiv.className = "error";
      cancelMessageDiv.classList.remove("hidden");
      return;
    }

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(
          activity
        )}/unregister?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (response.ok) {
        cancelMessageDiv.textContent = `Successfully cancelled your registration for ${activity}`;
        cancelMessageDiv.className = "success";
        cancelForm.reset();

        // Refresh activities list to show updated availability
        fetchActivities();
      } else {
        // Handle specific error cases
        if (response.status === 404) {
          cancelMessageDiv.textContent = "Activity not found";
        } else if (response.status === 400) {
          cancelMessageDiv.textContent = "You are not registered for this activity";
        } else {
          cancelMessageDiv.textContent = result.detail || "An error occurred";
        }
        cancelMessageDiv.className = "error";
      }

      cancelMessageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        cancelMessageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      cancelMessageDiv.textContent = "Failed to cancel registration. Please try again.";
      cancelMessageDiv.className = "error";
      cancelMessageDiv.classList.remove("hidden");
      console.error("Error cancelling registration:", error);
    }
  }

  // Handle form submission for signup
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(
          activity
        )}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = `Successfully signed up for ${activity}`;
        messageDiv.className = "success";
        signupForm.reset();

        // Refresh activities list to show updated participants and availability
        fetchActivities();
      } else {
        // Handle specific error cases
        if (response.status === 404) {
          messageDiv.textContent = "Activity not found";
        } else if (response.status === 400) {
          messageDiv.textContent = "You are already signed up for this activity";
        } else {
          messageDiv.textContent = result.detail || "An error occurred";
        }
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    }
  });

  // Handle form submission for cancellation
  cancelForm.addEventListener("submit", handleCancel);

  // Initialize app
  fetchActivities();
});
