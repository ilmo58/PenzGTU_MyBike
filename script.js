/* script.js — дополнительные удобства без ущерба базовому HTML.
   При отключённом JavaScript все тексты, ссылки и галерея остаются доступны. */
(function () {
  "use strict";

  document.documentElement.className += " js-ready";

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* Общие функции локального хранилища */
  /* Фильтр галереи */
  function initGallery() {
    var buttons = document.querySelectorAll(".filter-btn");
    var cards = document.querySelectorAll("#gallery-grid .photo-card");
    var counter = document.getElementById("gallery-count");
    if (!buttons.length || !cards.length) {
      return;
    }

    function applyFilter(category) {
      var shown = 0;
      var i;
      for (i = 0; i < cards.length; i += 1) {
        var match = category === "all" || cards[i].getAttribute("data-category") === category;
        if (match) {
          cards[i].className = cards[i].className.replace(/\s*is-hidden/g, "");
          shown += 1;
        } else if (cards[i].className.indexOf("is-hidden") === -1) {
          cards[i].className += " is-hidden";
        }
      }
      if (counter) {
        counter.textContent = "Показано фотографий: " + shown + " из " + cards.length + ".";
      }
    }

    for (var j = 0; j < buttons.length; j += 1) {
      (function (btn) {
        btn.addEventListener("click", function () {
          for (var k = 0; k < buttons.length; k += 1) {
            buttons[k].setAttribute("aria-pressed", "false");
            buttons[k].className = buttons[k].className.replace(/\s*is-active/g, "");
          }
          btn.setAttribute("aria-pressed", "true");
          btn.className += " is-active";
          applyFilter(btn.getAttribute("data-filter"));
        });
      }(buttons[j]));
    }
    applyFilter("all");
  }

  /* Гостевая книга: записи реально появляются на странице и сохраняются локально */
  function initGuestbook() {
    var form = document.getElementById("guest-form");
    var list = document.getElementById("feedback-list");
    var empty = document.getElementById("guest-empty");
    var status = document.getElementById("form-status");
    var clearBtn = document.getElementById("clear-guestbook");
    if (!form || !list) {
      return;
    }

    var items = [];
    var saved = storageGet("st1100-guestbook-v1");
    if (saved) {
      try {
        var parsed = JSON.parse(saved);
        if (Object.prototype.toString.call(parsed) === "[object Array]") {
          items = parsed;
        }
      } catch (e) {
        items = [];
      }
    }

    function render() {
      while (list.firstChild) {
        list.removeChild(list.firstChild);
      }
      for (var i = items.length - 1; i >= 0; i -= 1) {
        var li = document.createElement("li");
        var nameP = document.createElement("p");
        var textP = document.createElement("p");
        var strong = document.createElement("strong");
        var nameNode = document.createTextNode(items[i].name || "Гость");
        var metaNode = document.createTextNode(" — " + (items[i].date || ""));
        var textNode = document.createTextNode(items[i].text || "");
        strong.appendChild(nameNode);
        nameP.appendChild(strong);
        nameP.appendChild(metaNode);
        textP.appendChild(textNode);
        li.appendChild(nameP);
        li.appendChild(textP);
        list.appendChild(li);
      }
      if (empty) {
        empty.style.display = items.length ? "none" : "block";
      }
      if (clearBtn) {
        clearBtn.style.display = items.length ? "inline-block" : "none";
      }
      storageSet("st1100-guestbook-v1", JSON.stringify(items));
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var nameField = document.getElementById("guest-name");
      var textField = document.getElementById("guest-text");
      var name = nameField.value.replace(/^\s+|\s+$/g, "");
      var text = textField.value.replace(/^\s+|\s+$/g, "");
      if (!name || !text) {
        if (status) {
          status.innerHTML = "Пожалуйста, заполните имя и текст сообщения.";
        }
        return;
      }
      items.push({
        name: name.substring(0, 60),
        text: text.substring(0, 500),
        date: new Date().toLocaleDateString("ru-RU")
      });
      form.reset();
      if (status) {
        status.innerHTML = "Запись добавлена в гостевую книгу ниже и сохранена в вашем браузере.";
      }
      render();
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        items = [];
        if (status) {
          status.innerHTML = "Гостевая книга очищена.";
        }
        render();
      });
    }

    render();
  }

  function init() {
    initGallery();
    initGuestbook();
  }

  if (document.addEventListener) {
    document.addEventListener("DOMContentLoaded", init);
  } else if (window.attachEvent) {
    window.attachEvent("onload", init);
  }
}());
