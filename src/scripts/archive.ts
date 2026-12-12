type ArchiveFilter = "all" | "movie" | "series";

const archive = document.querySelector<HTMLElement>("[data-archive]");

if (archive) {
  const cards = Array.from(
    archive.querySelectorAll<HTMLElement>("[data-media-card]"),
  );
  const yearButtons = Array.from(
    archive.querySelectorAll<HTMLButtonElement>("[data-year-select]"),
  );
  const filterButtons = Array.from(
    archive.querySelectorAll<HTMLButtonElement>("[data-filter-kind]"),
  );
  const searchInput =
    document.querySelector<HTMLInputElement>("[data-archive-search]");
  const emptyState = archive.querySelector<HTMLElement>("[data-empty-state]");
  const resetButton =
    archive.querySelector<HTMLButtonElement>("[data-reset-filters]");
  const dialog = document.querySelector<HTMLDialogElement>(
    "[data-detail-dialog]",
  );
  const defaultYear = archive.dataset.defaultYear ?? "";
  const availableYears = new Set(
    yearButtons.map((button) => button.dataset.yearSelect ?? ""),
  );
  const requestedYear = new URLSearchParams(window.location.search).get("year");

  let activeYear =
    requestedYear && availableYears.has(requestedYear)
      ? requestedYear
      : defaultYear;
  let activeFilter: ArchiveFilter = "all";

  function updateArchive() {
    const searchTerm =
      searchInput?.value.trim().toLocaleLowerCase("es-ES") ?? "";
    let visibleCount = 0;

    cards.forEach((card) => {
      const matchesYear = card.dataset.year === activeYear;
      const matchesFilter =
        activeFilter === "all" || card.dataset.kind === activeFilter;
      const matchesSearch =
        !searchTerm || (card.dataset.search ?? "").includes(searchTerm);
      const isVisible = matchesYear && matchesFilter && matchesSearch;

      card.hidden = !isVisible;

      if (isVisible) {
        visibleCount += 1;
      }
    });

    yearButtons.forEach((button) => {
      const isActive = button.dataset.yearSelect === activeYear;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", String(isActive));
      button.tabIndex = isActive ? 0 : -1;
    });

    archive
      .querySelector<HTMLElement>("[data-media-grid]")
      ?.setAttribute("aria-labelledby", `year-tab-${activeYear}`);

    filterButtons.forEach((button) => {
      const isActive = button.dataset.filterKind === activeFilter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  }

  function selectYear(year: string, updateUrl = true) {
    if (!availableYears.has(year)) {
      return;
    }

    activeYear = year;

    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("year", year);
      window.history.replaceState(
        {},
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    }

    updateArchive();
  }

  function openDetails(button: HTMLButtonElement) {
    if (!dialog) {
      return;
    }

    const title = button.dataset.title ?? "";
    const typeLabel = button.dataset.typeLabel ?? "";
    const releaseYear = button.dataset.releaseYear ?? "";
    const watchedDate = button.dataset.watchedDate ?? "";
    const season = button.dataset.season ?? "";
    const rating = button.dataset.rating ?? "";
    const note = button.dataset.note ?? "";
    const synopsis = button.dataset.synopsis ?? "";
    const trailer = getYouTubeUrl(button.dataset.trailer ?? "");

    const titleElement = dialog.querySelector<HTMLElement>("[data-dialog-title]");
    const kindElement = dialog.querySelector<HTMLElement>("[data-dialog-kind]");
    const synopsisElement = dialog.querySelector<HTMLElement>(
      "[data-dialog-synopsis]",
    );
    const trailerElement = dialog.querySelector<HTMLAnchorElement>(
      "[data-dialog-trailer]",
    );
    const metaElement = dialog.querySelector<HTMLElement>("[data-dialog-meta]");
    const seasonElement = dialog.querySelector<HTMLElement>(
      "[data-dialog-season]",
    );
    const ratingElement = dialog.querySelector<HTMLElement>(
      "[data-dialog-rating]",
    );
    const noteWrap = dialog.querySelector<HTMLElement>(
      "[data-dialog-note-wrap]",
    );
    const noteElement = dialog.querySelector<HTMLElement>("[data-dialog-note]");
    const posterSlot = dialog.querySelector<HTMLElement>("[data-dialog-poster]");
    const cover = button.querySelector<HTMLElement>(".cover-image");

    if (titleElement) {
      titleElement.textContent = title;
    }

    if (kindElement) {
      kindElement.textContent = typeLabel;
    }

    if (synopsisElement) {
      synopsisElement.textContent = synopsis;
      synopsisElement.hidden = !synopsis;
    }

    if (trailerElement) {
      trailerElement.href = trailer || "#";
      trailerElement.hidden = !trailer;
    }

    if (metaElement) {
      metaElement.textContent = `Año de estreno: ${releaseYear} · Añadida el ${watchedDate}`;
    }

    if (seasonElement) {
      seasonElement.textContent = season;
      seasonElement.hidden = !season;
    }

    if (ratingElement) {
      ratingElement.textContent = rating
        ? `★ ${Number(rating).toLocaleString("es-ES", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })}`
        : "";
      ratingElement.hidden = !rating;
    }

    if (noteWrap && noteElement) {
      noteElement.textContent = note;
      noteWrap.hidden = !note;
    }

    if (posterSlot && cover) {
      posterSlot.replaceChildren(cover.cloneNode(true));
    }

    dialog.showModal();
  }

  function getYouTubeUrl(value: string) {
    try {
      const url = new URL(value);
      const allowedHosts = [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtu.be",
      ];

      return url.protocol === "https:" && allowedHosts.includes(url.hostname)
        ? url.href
        : "";
    } catch {
      return "";
    }
  }

  yearButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectYear(button.dataset.yearSelect ?? defaultYear);
    });
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filterKind;
      if (filter === "all" || filter === "movie" || filter === "series") {
        activeFilter = filter;
        updateArchive();
      }
    });
  });

  searchInput?.addEventListener("input", updateArchive);

  resetButton?.addEventListener("click", () => {
    activeFilter = "all";
    if (searchInput) {
      searchInput.value = "";
    }
    updateArchive();
  });

  archive
    .querySelectorAll<HTMLButtonElement>("[data-open-detail]")
    .forEach((button) => {
      button.addEventListener("click", () => openDetails(button));
    });

  if (dialog) {
    const detailDialog = dialog;

    detailDialog
      .querySelector<HTMLButtonElement>("[data-close-detail]")
      ?.addEventListener("click", () => detailDialog.close());

    detailDialog.addEventListener("click", (event) => {
      if (event.target === detailDialog) {
        detailDialog.close();
      }
    });
  }

  window.addEventListener("popstate", () => {
    const year = new URLSearchParams(window.location.search).get("year");
    if (year) {
      selectYear(year, false);
    }
  });

  selectYear(activeYear, false);
}

document
  .querySelectorAll<HTMLElement>("[data-highlight-switch]")
  .forEach((control) => {
    const target = control.dataset.highlightSwitch;
    const section = Array.from(
      document.querySelectorAll<HTMLElement>("[data-highlight-section]"),
    ).find((element) => element.dataset.highlightSection === target);

    if (!section) {
      return;
    }

    const buttons = Array.from(
      control.querySelectorAll<HTMLButtonElement>("[data-kind-select]"),
    );
    const items = Array.from(
      section.querySelectorAll<HTMLElement>("[data-highlight-item]"),
    );

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const kind = button.dataset.kindSelect;
        if (kind !== "movie" && kind !== "series") {
          return;
        }

        buttons.forEach((candidate) => {
          candidate.setAttribute(
            "aria-pressed",
            String(candidate.dataset.kindSelect === kind),
          );
        });

        items.forEach((item) => {
          item.hidden = item.dataset.kind !== kind;
        });
      });
    });
  });

