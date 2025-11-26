document.addEventListener("DOMContentLoaded", () => {
  const scroller = document.querySelector(".scroller")
  const originalItems = document.querySelectorAll(".item:not(.clone)")
  const prevBtn = document.querySelector(".prev")
  const nextBtn = document.querySelector(".next")
  const container = document.querySelector(".testimonials")

  const firstClone = originalItems[originalItems.length - 1].cloneNode(true)
  const lastClone = originalItems[0].cloneNode(true)
  firstClone.classList.add("clone")
  lastClone.classList.add("clone")

  scroller.insertBefore(firstClone, originalItems[0])
  scroller.appendChild(lastClone)

  const allItems = document.querySelectorAll(".item")
  let currentIndex = 1
  const itemWidth = originalItems[0].offsetWidth

  function centerItem(index) {
    const containerWidth = container.offsetWidth
    const scrollPosition = index * itemWidth - (containerWidth / 2 - itemWidth / 2)

    scroller.style.transition = "transform 0.5s ease"
    scroller.style.transform = `translateX(-${scrollPosition}px)`

    allItems.forEach((item) => item.classList.remove("active"))
    if (index > 0 && index < allItems.length - 1) {
      allItems[index].classList.add("active")
    }
  }

  function goToNext() {
    currentIndex++

    if (currentIndex >= allItems.length - 1) {
      setTimeout(() => {
        scroller.style.transition = "none"
        currentIndex = 1
        centerItem(currentIndex)
      }, 300)
    }

    centerItem(currentIndex)
  }

  function goToPrev() {
    currentIndex--

    if (currentIndex <= 0) {
      setTimeout(() => {
        scroller.style.transition = "none"
        currentIndex = allItems.length - 2
        centerItem(currentIndex)
      }, 300)
    }

    centerItem(currentIndex)
  }

  centerItem(currentIndex)

  prevBtn.addEventListener("click", goToPrev)
  nextBtn.addEventListener("click", goToNext)

  let touchStartX = 0

  container.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX
    },
    { passive: true },
  )

  container.addEventListener(
    "touchend",
    (e) => {
      const touchEndX = e.changedTouches[0].screenX
      const threshold = 50

      if (touchEndX < touchStartX - threshold) {
        goToNext()
      } else if (touchEndX > touchStartX + threshold) {
        goToPrev()
      }
    },
    { passive: true },
  )

  window.addEventListener("resize", () => {
    scroller.style.transition = "none"
    centerItem(currentIndex)
  })

  const feedbackForm = document.getElementById("feedbackForm")

  if (feedbackForm) {
    feedbackForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const submitBtn = feedbackForm.querySelector(".submit-btn")
      const feedbackMessage = document.getElementById("feedbackMessage")

      const name = document.getElementById("name").value
      const email = document.getElementById("email").value
      const phone = document.getElementById("phone").value
      const message = document.getElementById("message").value

      // Disable button during submission
      submitBtn.disabled = true
      submitBtn.textContent = "Отправка..."
      feedbackMessage.textContent = ""
      feedbackMessage.className = "feedback-message"

      try {
        const response = await fetch("/api/feedback", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            phone,
            message,
          }),
        })

        const data = await response.json()

        if (response.ok) {
          feedbackMessage.textContent = "Спасибо! Ваше сообщение отправлено в Telegram ✓"
          feedbackMessage.className = "feedback-message success"
          feedbackForm.reset()
        } else {
          feedbackMessage.textContent = data.error || "Ошибка при отправке сообщения"
          feedbackMessage.className = "feedback-message error"
        }
      } catch (error) {
        console.error("Error:", error)
        feedbackMessage.textContent = "Ошибка соединения. Попробуйте позже."
        feedbackMessage.className = "feedback-message error"
      } finally {
        submitBtn.disabled = false
        submitBtn.textContent = "Отправить в Telegram"
      }
    })
  }
})

document.addEventListener("DOMContentLoaded", () => {
  const options = {
    root: null,
    rootMargin: "5px",
    threshold: 0.2,
  }

  const callback = (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active")
      } else {
        entry.target.classList.remove("active")
      }
    })
  }

  const observer = new IntersectionObserver(callback, options)
  const targets = document.querySelectorAll(".anim-right, .anim-left, .anim-up")

  targets.forEach((target) => {
    observer.observe(target)
  })
})
