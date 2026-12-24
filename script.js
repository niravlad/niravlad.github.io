/**
 * Nirav Lad Portfolio & Resume Interactive Engine
 * niravlad.com
 */

// Project Case Studies Data
const projectDatabase = {
  1: {
    id: 1,
    title: "Enterprise Healthcare Cloud Data Warehouse & ADF Engine",
    client: "InfuCare Rx Inc. (USA)",
    category: "database",
    categoryLabel: "Azure SQL, Cloud ETL & GitHub Actions",
    summary: "Architected and optimized high-performance, HIPAA-compliant enterprise Azure SQL databases and ADF pipelines for patient and prescription workflows, handling millions of records daily.",
    problem: "The healthcare system experienced high latency during peak transaction hours, slow nightly batch ETL cycles, and indexing bottlenecks across multi-terabyte patient prescription tables.",
    solution: "Migrated workloads to Azure SQL Managed Instance, designed automated Azure Data Factory (ADF) pipelines, refactored high-load stored procedures, and automated schema deployments using GitHub Actions CI/CD.",
    architecture: [
      "Azure SQL Database & Managed Instance with Auto-scaling and Read Replicas",
      "Azure Data Factory (ADF) workflows for cross-platform EHR/billing data ingestion",
      "GitHub Actions automated CI/CD release workflows for database schema migrations (DACPAC / SSDT)",
      "Dynamic indexing, DMV monitoring, and locking/deadlock mitigation routines",
      "Automated data integrity checks and strict HIPAA-compliant audit logging"
    ],
    tech: ["Azure SQL", "GitHub Actions", "Azure Data Factory (ADF)", "SQL Server", "T-SQL", "Stored Procedures", "DACPAC"],
    impact: "Cut nightly batch processing time by 65%, reduced peak CPU utilization by 42%, and automated database deployment cycle times down to minutes."
  },
  2: {
    id: 2,
    title: "Global Diamond Trading & Multi-Vendor Inventory Portal",
    client: "Lynx Softech",
    category: "fullstack",
    categoryLabel: "Full-Stack, Cloud & GitHub Actions",
    summary: "Led the development of a high-throughput B2B diamond trading portal integrating global gemstone exchange APIs with instant faceted search.",
    problem: "Brokers and merchants faced severe delays when querying millions of multi-attribute certified diamond records with dynamic pricing adjustments and real-time currency conversions.",
    solution: "Built a microservices-inspired architecture with .NET Core Web API, React.js frontend, and a tuned PostgreSQL cluster, deployed via GitHub Actions CI/CD onto Azure App Services.",
    architecture: [
      "React.js Single Page Application with dynamic multi-attribute facet filtering",
      ".NET Core REST APIs with CQRS pattern and token authentication",
      "GitHub Actions multi-stage CI/CD build & release workflow with automated testing",
      "PostgreSQL database with custom JSONB and B-Tree indexing for diamond grading criteria",
      "Azure App Service deployment with auto-scaling rules and Application Insights monitoring"
    ],
    tech: ["GitHub Actions", "Azure App Service", "React.js", ".NET Core API", "PostgreSQL", "C#", "REST APIs", "Redis"],
    impact: "Supported 100,000+ daily gemstone searches, handled 2M+ API calls daily with sub-80ms response times, achieving 99.98% system uptime."
  },
  3: {
    id: 3,
    title: "University Enterprise Management System & Analytics Suite",
    client: "Uka Tarsadia University",
    category: "fullstack",
    categoryLabel: "Enterprise ERP & BI",
    summary: "Engineered campus-wide digital ERP powering admissions, exam scheduling, fee collection, and executive Power BI analytics for 15,000+ students.",
    problem: "University departments worked in silos with disconnected legacy systems, delayed manual fee reconciliations, and slow semester grade publishing cycles.",
    solution: "Created an integrated full-stack ASP.NET MVC and SQL Server platform coupled with Power BI and RDLC/Crystal Reports automated delivery workflows.",
    architecture: [
      "ASP.NET MVC & C# backend with role-based access control (RBAC)",
      "High-availability SQL Server database with transactional integrity for financial audits",
      "Automated Power BI executive dashboards for enrollment, attendance, and revenue tracking",
      "REST & SOAP service integration for online payment gateways and biometric attendance"
    ],
    tech: ["ASP.NET MVC", "C#", "SQL Server", "Power BI", "Crystal Reports", "RDLC", "REST/SOAP"],
    impact: "Automated 40+ manual campus administrative workflows, eliminated fee reconciliation errors, and accelerated semester grade publishing from 3 weeks to 48 hours."
  },
  4: {
    id: 4,
    title: "Enterprise Query Performance Tuning & Optimization Engine",
    client: "InfuCare Rx Inc. (USA)",
    category: "database",
    categoryLabel: "Database Performance Tuning",
    summary: "Engineered deep diagnostic routines and query optimization frameworks to eliminate index fragmentation and deadlock spikes in clinical databases.",
    problem: "Complex analytic queries executed by cross-functional teams were causing blocking locks and high tempdb spills during peak clinical hours.",
    solution: "Analyzed execution plans, refactored non-SARGable WHERE predicates, replaced cursor routines with set-based operations, and implemented covering indexes.",
    architecture: [
      "Extended Events and SQL Profiler telemetry tracking",
      "Comprehensive index defragmentation and statistics update schedules",
      "Refactored complex stored procedures, scalar UDFs into inline table-valued functions",
      "Query Store baseline analysis for proactive regression detection"
    ],
    tech: ["SQL Server", "T-SQL", "Query Store", "Extended Events", "Execution Plans", "Indexing Strategies"],
    impact: "Zero critical deadlock incidents post-deployment; sustained 99.9% database availability across multiple US regional hubs."
  },
  5: {
    id: 5,
    title: "Diamond Market Real-Time Integration REST API Gateway",
    client: "Lynx Softech",
    category: "backend",
    categoryLabel: "Backend & Web APIs",
    summary: "Designed and implemented robust, secure RESTful micro-endpoints enabling third-party merchants to synchronize inventories seamlessly.",
    problem: "Legacy diamond vendor feeds had disparate data standards, lack of rate-limiting, and inconsistent data validation leading to dirty database imports.",
    solution: "Engineered a hardened API gateway with .NET Core, Swagger documentation, JWT authentication, request throttling, and unified data transformation pipelines.",
    architecture: [
      ".NET Core Web API with clean onion architecture",
      "Custom middleware for request sanitization, error interception, and rate-limiting",
      "Entity Framework Core with optimized compiled queries and Dapper for bulk operations",
      "Automated unit testing with xUnit and CI/CD integration"
    ],
    tech: [".NET Core", "C#", "Entity Framework Core", "Dapper", "Swagger", "JWT", "REST API"],
    impact: "Successfully integrated 25+ global diamond merchant vendors, reducing feed synchronization discrepancies by 98%."
  },
  6: {
    id: 6,
    title: "Automated Institutional Reporting & BI Pipeline",
    client: "Uka Tarsadia University",
    category: "bi",
    categoryLabel: "BI & Data Engineering",
    summary: "Developed automated data extraction and visualization pipelines transforming raw institutional transactional data into interactive BI insights.",
    problem: "University management relied on static, outdated spreadsheets that required hours of manual collation and lacked real-time visibility into academic KPIs.",
    solution: "Built scheduled ETL pipelines that aggregated operational data into reporting data marts, feeding dynamic Power BI dashboards and auto-generated PDF reports.",
    architecture: [
      "Automated SQL Agent jobs running nightly staging and aggregation routines",
      "Power BI semantic models with DAX measures for retention, passing percentage, and fee collection",
      "Crystal Reports / RDLC engine for generating verifiable digital student transcripts",
      "Role-tailored email distribution lists for deans and department heads"
    ],
    tech: ["Power BI", "DAX", "SQL Server", "ETL Jobs", "Crystal Reports", "RDLC", "C#"],
    impact: "Provided executive leadership with single-pane-of-glass institutional metrics and saved over 120 staff hours every month."
  },
  7: {
    id: 7,
    title: "Tax Consultancy & Corporate Accounting Portal",
    client: "Sandeep Mistry & Associates",
    liveUrl: "https://smassociates.info/",
    category: "fullstack",
    categoryLabel: "Corporate Web App & Financial Portal",
    summary: "Architected and delivered the official corporate web application for Sandeep Mistry & Associates (https://smassociates.info/), a premier tax consultancy and accounting firm in Surat, Gujarat.",
    problem: "The firm required a modern, responsive, and search-optimized digital web platform to showcase GST registration, corporate auditing, tax advisory, and automated consultation scheduling.",
    solution: "Designed and engineered an ultra-fast responsive web portal integrated with Schema.org JSON-LD structured data for local accounting search dominance, interactive service catalog modules, and direct inquiry routing.",
    architecture: [
      "Modern mobile-first responsive web design with interactive service discovery",
      "Schema.org AccountingService JSON-LD microdata integration for search visibility",
      "Direct client lead routing with WhatsApp API and email notifications",
      "Optimized static asset delivery achieving sub-second load times and 95+ Google Lighthouse scores"
    ],
    tech: ["HTML5", "CSS3", "JavaScript", "Responsive UI", "Schema.org SEO", "Lead Capture", "FinTech"],
    impact: "Delivered 100% cross-device compatibility, streamlined client inquiries for GST and auditing services, and established the firm's primary digital web presence."
  },
  8: {
    id: 8,
    title: "Enterprise Office Management & GST Compliance Cloud ERP",
    client: "Sandeep Mistry & Associates (Confidential Internal ERP)",
    category: "fullstack",
    categoryLabel: "MERN Stack Enterprise ERP (Vercel & MongoDB)",
    summary: "Architected and engineered the full-stack office management and GST compliance ERP system built with the MERN stack (MongoDB, Express, React, Node.js) and deployed on Vercel, managing 100+ active corporate client accounts, staff access, and tax return lifecycles.",
    problem: "Accounting and tax consultancy workflows relied on manual spreadsheets and disparate records, leading to delayed GSTR-1/3B filing tracking, lack of client onboarding audits, and difficult task prioritization across staff.",
    solution: "Built a centralized cloud ERP using the MERN stack deployed on Vercel with MongoDB. Integrated dynamic GSTR-1 and GSTR-3B compliance registries, a 4-step wizard for client onboarding, role-based employee access (SUPER_ADMIN, Staff, Consultant), Excel export, and real-time filing status dashboards.",
    architecture: [
      "MERN Architecture: React.js SPA frontend paired with Express & Node.js backend services deployed on Vercel serverless edge infrastructure",
      "MongoDB NoSQL database with flexible document schemas for client firms, return filing registries, and employee profiles",
      "Comprehensive GST compliance module for GSTR-1, GSTR-3B, amendments, and document repository",
      "Multi-step client management wizard (Firm Info, Service Mapping, Banking/ID, Review)",
      "Role-Based Access Control (RBAC) with granular employee management and activity auditing",
      "Enterprise security with data sanitization, privacy masking for confidential PAN/client records, and private network protection"
    ],
    tech: ["MERN Stack", "MongoDB", "Express.js", "React.js", "Node.js", "Vercel", "REST APIs", "GST Compliance", "RBAC Security"],
    impact: "Managing 100+ active corporate client accounts, zero compliance filing deadline misses, automated GSTR-1/3B lifecycle tracking, and reduced client onboarding time by 75%."
  },
  9: {
    id: 9,
    title: "SQL Performance Lab: Slow vs Optimized Queries",
    client: "Technical Demonstration (open source)",
    liveUrl: "https://github.com/niravlad/sql-performance-lab",
    liveLabel: "View Source Code on GitHub",
    category: "database",
    categoryLabel: "SQL Server Performance Engineering",
    summary: "A reproducible lab on a generated 620,000-row SQL Server database that compares slow and optimized queries, execution plans, indexing strategies and stored procedure designs with measured results.",
    problem: "Query tuning claims are easy to make and hard to verify. A demonstration needs realistic data volume, identical result sets for each pair of queries, and numbers that anyone can reproduce.",
    solution: "Seeded 20k customers, 200k orders and 400k order items with set-based T-SQL, then wrote paired slow/fast queries, a before/after index experiment, and a cursor-versus-set-based stored procedure rewrite that is verified to return identical output.",
    architecture: [
      "Set-based data generator (no loops) producing 620,000 rows in about 4 seconds",
      "SARGability fixes: function-wrapped date filter 673 reads to 22 reads (Index Scan to Index Seek), leading wildcard 142 to 5, implicit NVARCHAR conversion 1,035 to 6",
      "Index design: composite (CustomerId, Status) plus covering INCLUDE indexes cut a workload query from 3,134 to 58 logical reads",
      "Stored procedure refactor: cursor and scalar UDF replaced by one OUTER APPLY statement with TRY/CATCH and a transaction, 2,787 ms to 149 ms with zero mismatched rows",
      "DMV queries for index usage and missing-index suggestions"
    ],
    tech: ["SQL Server", "T-SQL", "Execution Plans", "Index Tuning", "STATISTICS IO/TIME", "Stored Procedures", "DMVs"],
    impact: "Measured on SQL Server 2019 (LocalDB): up to ~54x fewer logical reads and ~18.7x faster procedure execution. All scripts are repeatable."
  },
  10: {
    id: 10,
    title: "Business Management API (ASP.NET Core + SQL Server)",
    client: "Technical Demonstration (open source)",
    liveUrl: "https://github.com/niravlad/business-management-api",
    liveLabel: "View Source Code on GitHub",
    category: "backend",
    categoryLabel: "ASP.NET Core Web API",
    summary: "A .NET 10 REST API for customer and employee management with JWT authentication, role-based authorization, Entity Framework Core on SQL Server, and interactive Swagger documentation.",
    problem: "Business back-ends need to expose data to several kinds of users safely: staff who may read, managers who may edit, and administrators who may see sensitive HR data.",
    solution: "Built a controller-based Web API with DTO validation, unique constraints, server-side paging, soft deletes, three roles, and a Swagger UI with a Bearer-token Authorize button.",
    architecture: [
      "JWT bearer authentication with issuer, audience, signature and lifetime validation",
      "Roles Admin, Manager and Viewer enforced with [Authorize(Roles = ...)]; employee salary is returned only to Admin",
      "ASP.NET Identity PasswordHasher (PBKDF2); identical login error for unknown user and wrong password",
      "EF Core with SQL Server, unique indexes on e-mail, AsNoTracking reads, paging capped at 100 rows",
      "RFC 7807 problem details: 400 validation, 401, 403, 409 duplicate e-mail",
      "Secrets are not committed: production config starts empty and the app refuses to boot without a signing key"
    ],
    tech: ["ASP.NET Core", "C#", ".NET 10", "Entity Framework Core", "SQL Server", "JWT", "Swagger / OpenAPI"],
    impact: "Verified end to end against SQL Server: authentication, role restrictions, validation and conflict handling all behave as documented."
  },
  11: {
    id: 11,
    title: "Database Synchronization & Reconciliation Engine",
    client: "Technical Demonstration (open source)",
    liveUrl: "https://github.com/niravlad/database-sync-engine",
    liveLabel: "View Source Code on GitHub",
    category: "database",
    categoryLabel: "Data Engineering & ETL",
    summary: "A T-SQL sync engine that moves changes from a messy source database to a constrained target database, logs every rejected row with a reason, and proves the result with an independent reconciliation.",
    problem: "Legacy source data contains duplicates, invalid values and silent edits. A naive copy either fails on the first bad row or hides data loss.",
    solution: "Implemented watermark-based incremental extraction, normalization, validation, in-batch and cross-database duplicate handling, hash-based change detection, transactional apply, run and error logs, and a reconciliation procedure.",
    architecture: [
      "Two databases (SyncSource, SyncTarget) on one instance with cross-database reads",
      "Incremental extract by ModifiedAt watermark, advanced in the same transaction as the data",
      "Validation and duplicate handling: INVALID_EMAIL, DUPLICATE_IN_SOURCE, DUPLICATE_IN_TARGET rows are skipped and logged, not fatal",
      "SHA2-256 row hash so touched-but-unchanged rows are not rewritten",
      "SyncRunLog and SyncErrorLog tables; a hard failure rolls back and records RUN_FAILED",
      "Reconciliation reports MISSING_IN_TARGET (with reason), ORPHAN_IN_TARGET and VALUE_MISMATCH"
    ],
    tech: ["SQL Server", "T-SQL", "ETL", "Change Detection", "Error Logging", "Data Reconciliation"],
    impact: "Re-running with no source changes reads 0 rows; a scenario with 4 bad rows, 1 clash and a hand-edited target row is fully accounted for by the logs and the reconciliation."
  },
  12: {
    id: 12,
    title: "Clean Architecture .NET 10 Order Management API",
    client: "Open Source (reference architecture)",
    liveUrl: "https://github.com/niravlad/clean-architecture-dotnet",
    liveLabel: "View Source Code on GitHub",
    category: "backend",
    categoryLabel: ".NET Architecture & Testing",
    summary: "A compact, production-style .NET 10 service showing how a company-grade codebase is structured: Domain, Application, Infrastructure and API layers with enforced dependency direction.",
    problem: "Many sample APIs put business logic in controllers and tie it to the database, which makes rules hard to test and change.",
    solution: "Business rules live in domain entities, each use case is a small handler behind repository ports, EF Core is an adapter, and the API only translates HTTP. Expected failures are returned as Result values and mapped to RFC 7807 responses in one place.",
    architecture: [
      "Domain: Product and Order entities enforce invariants (stock reservation, price snapshot, single cancellation)",
      "Application: one handler per use case, ports for repositories and unit of work, Result<T> instead of exceptions for expected outcomes",
      "Infrastructure: EF Core with SQL Server, rowversion optimistic concurrency, owned order items, transactional saves",
      "API: thin controllers, central error mapping, health check with database probe, per-IP rate limiter, Swagger",
      "Quality gates: warnings as errors, 25 tests (domain, application with fakes, API via WebApplicationFactory), GitHub Actions CI"
    ],
    tech: [".NET 10", "C#", "ASP.NET Core", "EF Core", "SQL Server", "xUnit", "GitHub Actions"],
    impact: "All 25 tests pass in CI on Linux and the API was also run end to end against SQL Server."
  },
  13: {
    id: 13,
    title: "SQL Server DBA Diagnostic Toolkit",
    client: "Open Source (DBA toolkit)",
    liveUrl: "https://github.com/niravlad/sql-server-dba-toolkit",
    liveLabel: "View Source Code on GitHub",
    category: "database",
    categoryLabel: "Database Administration & Performance",
    summary: "Seven read-only diagnostic scripts that answer the questions asked first during a SQL Server incident or health check.",
    problem: "When a database is slow or at risk, time is lost writing ad-hoc DMV queries and deciding what to look at first.",
    solution: "A small set of focused scripts, each answering one question, safe to run on production because they only read DMVs and catalog views.",
    architecture: [
      "Top statements by CPU with average reads, elapsed time and query plans",
      "Blocking chains and head blockers; long-running open transactions",
      "Missing-index ranking with suggested DDL, plus never-read indexes that only cost writes",
      "Fragmentation report that generates REORGANIZE / REBUILD commands without executing them",
      "Filtered wait statistics with plain-language hints; database size and backup recoverability check"
    ],
    tech: ["SQL Server", "T-SQL", "DMVs", "Wait Statistics", "Index Tuning", "Backup & Recovery"],
    impact: "Every script was executed against SQL Server 2019, and the caveats (DMV resets, edition limits) are documented."
  },
  14: {
    id: 14,
    title: "Redis Caching in .NET: Production-Grade Cache-Aside",
    client: "Open Source (performance engineering)",
    liveUrl: "https://github.com/niravlad/redis-caching-dotnet",
    liveLabel: "View Source Code on GitHub",
    category: "backend",
    categoryLabel: "Caching & Performance",
    summary: "An ASP.NET Core API that puts Redis in front of a slow data source and handles the failure modes that usually appear only in production.",
    problem: "A naive cache helps until a hot key expires and hundreds of requests hit the database together, a missing id is requested in a loop, a write leaves stale data, or Redis itself goes down.",
    solution: "Implemented cache-aside behind a small ICacheStore port with a Redis adapter and an in-memory adapter, then added single-flight loading, negative caching, TTL jitter, version-stamp invalidation and a circuit breaker, each covered by tests.",
    architecture: [
      "Single-flight loading with a Redis lock (SET NX PX) and Lua compare-and-delete release; waiting callers reuse the winner's result, across multiple app instances",
      "Negative caching for missing ids, TTL jitter to avoid synchronized expiry",
      "Invalidate-on-write for items and a list version stamp (INCR) that invalidates every cached page without scanning keys",
      "Fail-open to the data source plus a circuit breaker so a Redis outage degrades speed, not availability",
      "X-Cache HIT/MISS/COALESCED headers and a /api/cache/stats endpoint (hit ratio, source loads, cache errors)",
      "24 tests: the same scenarios run on the in-memory store and on a real redis:7 container in GitHub Actions"
    ],
    tech: ["Redis", "StackExchange.Redis", ".NET 10", "ASP.NET Core", "Distributed Locking", "xUnit", "GitHub Actions"],
    impact: "50 concurrent cold reads of one key cause a single database call; a cached read returns in about 0 ms versus about 200 ms from the source."
  }
};

// Initialize DOM Events
document.addEventListener("DOMContentLoaded", () => {
  initNavbarScroll();
  initThemeToggle();
  initProjectFiltering();
  initProjectModal();
  initSkillsTabs();
  initMetricsCounter();
  initClipboardButtons();
  initContactForm();
  initMobileMenu();
});

// Navbar background on scroll
function initNavbarScroll() {
  const header = document.querySelector(".header");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }

    // Scroll spy
    let currentSection = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentSection}`) {
        link.classList.add("active");
      }
    });
  });
}

// Mobile Menu Toggle
function initMobileMenu() {
  const toggleBtn = document.querySelector(".mobile-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("active");
      const icon = toggleBtn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars");
        icon.classList.toggle("fa-times");
      }
    });

    // Close on link click
    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        const icon = toggleBtn.querySelector("i");
        if (icon) {
          icon.classList.add("fa-bars");
          icon.classList.remove("fa-times");
        }
      });
    });
  }
}

// Dark/Light Theme Switching
function initThemeToggle() {
  const themeBtn = document.getElementById("themeToggleBtn");
  const savedTheme = localStorage.getItem("nirav-theme") || "dark";

  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
      const newTheme = currentTheme === "dark" ? "light" : "dark";
      
      document.documentElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("nirav-theme", newTheme);
      updateThemeIcon(newTheme);
      showToast(`Switched to ${newTheme} mode`);
    });
  }
}

function updateThemeIcon(theme) {
  const icon = document.querySelector("#themeToggleBtn i");
  if (icon) {
    if (theme === "light") {
      icon.className = "fas fa-moon";
    } else {
      icon.className = "fas fa-sun";
    }
  }
}

// Project Filtering
function initProjectFiltering() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const filterVal = btn.getAttribute("data-filter");

      projectCards.forEach(card => {
        const cardCat = card.getAttribute("data-category");
        if (filterVal === "all" || cardCat === filterVal) {
          card.style.display = "flex";
          card.style.animation = "fadeIn 0.4s ease forwards";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

// Project Details Modal
function initProjectModal() {
  const modalOverlay = document.getElementById("projectModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalFooterClose = document.getElementById("modalFooterClose");
  const viewBtns = document.querySelectorAll(".btn-view-project");

  if (!modalOverlay) return;

  viewBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const projectId = btn.getAttribute("data-project-id");
      const project = projectDatabase[projectId];

      if (project) {
        populateProjectModal(project);
        modalOverlay.classList.add("active");
        document.body.style.overflow = "hidden";
      }
    });
  });

  const closeModal = () => {
    modalOverlay.classList.remove("active");
    document.body.style.overflow = "";
  };

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalFooterClose) modalFooterClose.addEventListener("click", closeModal);

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay.classList.contains("active")) {
      closeModal();
    }
  });
}

function populateProjectModal(project) {
  document.getElementById("modalProjectTag").textContent = `${project.client} • ${project.categoryLabel}`;
  document.getElementById("modalProjectTitle").textContent = project.title;
  document.getElementById("modalProjectSummary").textContent = project.summary;
  document.getElementById("modalProjectProblem").textContent = project.problem;
  document.getElementById("modalProjectSolution").textContent = project.solution;
  document.getElementById("modalProjectImpact").textContent = project.impact;

  const archList = document.getElementById("modalProjectArchitecture");
  archList.innerHTML = project.architecture.map(item => `<li><i class="fas fa-check-circle" style="color:var(--accent-cyan); margin-right:8px;"></i>${item}</li>`).join("");

  const techContainer = document.getElementById("modalProjectTech");
  techContainer.innerHTML = project.tech.map(t => `<span class="skill-tag highlight">${t}</span>`).join("");

  const modalFooter = document.querySelector(".modal-footer");
  let liveBtn = document.getElementById("modalLiveSiteBtn");
  if (project.liveUrl) {
    if (!liveBtn) {
      liveBtn = document.createElement("a");
      liveBtn.id = "modalLiveSiteBtn";
      liveBtn.className = "btn btn-emerald btn-sm";
      liveBtn.target = "_blank";
      liveBtn.rel = "noopener noreferrer";
      modalFooter.prepend(liveBtn);
    }
    liveBtn.href = project.liveUrl;
    liveBtn.innerHTML = `<i class="fas fa-external-link-alt"></i> ${project.liveLabel || "Visit Live Website"}`;
    liveBtn.style.display = "inline-flex";
  } else if (liveBtn) {
    liveBtn.style.display = "none";
  }
}

// Skills Category Tabs (Optional filtering or highlighting)
function initSkillsTabs() {
  const tabBtns = document.querySelectorAll(".skill-tab-btn");
  const skillCards = document.querySelectorAll(".skill-category-card");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const tabCategory = btn.getAttribute("data-skill-category");

      skillCards.forEach(card => {
        const category = card.getAttribute("data-category");
        if (tabCategory === "all" || category === tabCategory) {
          card.style.display = "flex";
          card.style.animation = "fadeIn 0.3s ease forwards";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

// Metrics Counter Animation
function initMetricsCounter() {
  const metricNumbers = document.querySelectorAll(".metric-number");
  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        metricNumbers.forEach(num => {
          const target = parseInt(num.getAttribute("data-target"), 10);
          const suffix = num.getAttribute("data-suffix") || "";
          let count = 0;
          const duration = 1500;
          const stepTime = 30;
          const increment = Math.ceil(target / (duration / stepTime));

          const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
              count = target;
              clearInterval(timer);
            }
            num.textContent = count + suffix;
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  const metricsStrip = document.querySelector(".metrics-strip");
  if (metricsStrip) {
    observer.observe(metricsStrip);
  }
}

// Copy to Clipboard Buttons
function initClipboardButtons() {
  const copyBtns = document.querySelectorAll(".btn-copy-channel");

  copyBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const valueToCopy = btn.getAttribute("data-copy");
      if (valueToCopy) {
        navigator.clipboard.writeText(valueToCopy).then(() => {
          const originalText = btn.innerHTML;
          btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
          btn.style.background = "var(--accent-emerald)";
          btn.style.color = "#042f2e";

          showToast(`Copied to clipboard: ${valueToCopy}`);

          setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = "";
            btn.style.color = "";
          }, 2000);
        }).catch(err => {
          showToast(`Failed to copy: ${err}`);
        });
      }
    });
  });
}

// Contact Form Handler
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("formName").value.trim();
    const email = document.getElementById("formEmail").value.trim();
    const subject = document.getElementById("formSubject").value.trim() || "Inquiry from niravlad.com";
    const message = document.getElementById("formMessage").value.trim();

    if (!name || !email || !message) {
      showToast("Please fill in all required fields.");
      return;
    }

    // Compose mailto fallback link and notify user
    const mailtoUrl = `mailto:ladnirav35@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hi Nirav,\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;

    showToast("Launching email client to send message to Nirav Lad...");
    setTimeout(() => {
      window.location.href = mailtoUrl;
    }, 600);

    form.reset();
  });
}

// Toast Notification Utility
function showToast(message) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="fas fa-info-circle" style="color:var(--accent-cyan)"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(50px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Scroll progress bar
document.addEventListener("DOMContentLoaded", () => {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.prepend(bar);
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : "0";
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
});
