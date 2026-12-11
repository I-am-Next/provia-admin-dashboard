"use client";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  CirclePlus,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Tags,
  Trash2,
  Wrench,
} from "lucide-react";

import type {
  CatalogueCategory,
  CatalogueServiceItem,
  CatalogueSkill,
  SkillProposalDecision,
} from "@/api/types/catalogue.types";

import {
  useCatalogueCategories,
  useCatalogueServices,
  useCatalogueSkills,
  useConfigureQualification,
  useCreateCategory,
  useCreateService,
  useCreateSkill,
  useDeactivateCategory,
  useDeactivateService,
  useDeactivateSkill,
  useReviewSkillProposal,
  useServiceQualification,
  useSkillProposals,
  useUpdateCategory,
  useUpdateService,
  useUpdateSkill,
} from "@/features/catalogue/hooks/use-catalogue";

import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

type CatalogueTab =
  | "categories"
  | "services"
  | "skills"
  | "qualification"
  | "proposals";

const TABS: {
  id: CatalogueTab;
  label: string;
  icon: typeof Tags;
}[] = [
  { id: "categories", label: "Categories", icon: Tags },
  { id: "services", label: "Services", icon: Wrench },
  { id: "skills", label: "Canonical skills", icon: BookOpen },
  { id: "qualification", label: "Qualifications", icon: ShieldCheck },
  { id: "proposals", label: "Skill proposals", icon: CirclePlus },
];

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StatusPill({ active }: { active: boolean }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function ProposalStatus({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING_REVIEW: "bg-amber-50 text-amber-700",
    APPROVED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-red-50 text-red-700",
    DUPLICATE: "bg-slate-100 text-slate-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        styles[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-xs text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function LoadingState({ label = "Loading catalogue…" }: { label?: string }) {
  return (
    <div className="flex min-h-40 items-center justify-center gap-2 text-xs text-[#849287]">
      <LoaderCircle className="h-4 w-4 animate-spin" />
      {label}
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#dfe8dd] px-5 py-12 text-center">
      <BookOpen className="mx-auto h-8 w-8 text-[#a2b0a4]" />
      <p className="mt-3 text-sm font-semibold text-[#405b48]">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[#89968d]">
        {description}
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[#405b48]">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        className="mt-2 h-10 w-full rounded-lg border border-[#e0e8de] bg-white px-3 text-xs text-[#405b48] outline-none transition placeholder:text-[#a7b1a8] focus:border-[#789a80]"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[#405b48]">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={3}
        className="mt-2 w-full resize-y rounded-lg border border-[#e0e8de] bg-white px-3 py-2.5 text-xs leading-5 text-[#405b48] outline-none transition placeholder:text-[#a7b1a8] focus:border-[#789a80]"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[#405b48]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-lg border border-[#e0e8de] bg-white px-3 text-xs text-[#405b48] outline-none transition focus:border-[#789a80]"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#e7ece5] bg-white shadow-[0_2px_12px_rgba(30,55,39,0.025)]">
      <div className="border-b border-[#edf0eb] px-5 py-4">
        <h2 className="text-sm font-semibold text-[#294638]">{title}</h2>
        <p className="mt-1 text-xs text-[#89968d]">{description}</p>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function ActionButton({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
  type?: "button" | "submit";
}) {
  const styles = {
    primary: "bg-[#214c39] text-white hover:bg-[#173d2d]",
    secondary:
      "border border-[#e0e8de] bg-white text-[#526b58] hover:bg-[#f7faf6]",
    danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Categories                                                                 */
/* -------------------------------------------------------------------------- */

function CategoriesSection({
  categories,
  canManage,
}: {
  categories: CatalogueCategory[];
  canManage: boolean;
}) {
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deactivateMutation = useDeactivateCategory();

  const [editing, setEditing] = useState<CatalogueCategory | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const visibleCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  const pending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deactivateMutation.isPending;

  function resetForm() {
    setEditing(null);
    setName("");
    setDescription("");
    setError("");
  }

  function editCategory(category: CatalogueCategory) {
    setEditing(category);
    setName(category.name);
    setDescription(category.description ?? "");
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const request = {
      name: name.trim(),
      description: description.trim(),
    };

    if (!request.name) return;

    const options = {
      onSuccess: resetForm,
      onError: (cause: Error) => setError(cause.message),
    };

    if (editing) {
      updateMutation.mutate(
        {
          categoryId: editing.id,
          request,
        },
        options,
      );
    } else {
      createMutation.mutate(request, options);
    }
  }

  function deactivate(category: CatalogueCategory) {
    if (
      !window.confirm(
        `Deactivate "${category.name}"? This action will be handled by Catalogue Service.`,
      )
    ) {
      return;
    }

    setError("");

    deactivateMutation.mutate(category.id, {
      onError: (cause: Error) => setError(cause.message),
    });
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.5fr)]">
      {canManage && (
        <Panel
          title={editing ? "Edit category" : "Create category"}
          description="Organise the professional services available on Provia."
        >
          <form onSubmit={submit} className="space-y-4">
            <Field
              label="Category name"
              value={name}
              onChange={setName}
              placeholder="e.g. Plumbing"
              required
            />

            <TextAreaField
              label="Description"
              value={description}
              onChange={setDescription}
              placeholder="Describe the category and the work it covers."
            />

            {error && <ErrorMessage message={error} />}

            <div className="flex flex-wrap gap-2">
              <ActionButton type="submit" disabled={pending || !name.trim()}>
                {pending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {editing ? "Save changes" : "Create category"}
              </ActionButton>

              {editing && (
                <ActionButton variant="secondary" onClick={resetForm}>
                  Cancel
                </ActionButton>
              )}
            </div>
          </form>
        </Panel>
      )}

      <Panel
        title="Service categories"
        description="Categories organise services and canonical provider skills."
      >
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#e5ebe4] px-3">
          <Search className="h-4 w-4 text-[#93a096]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories…"
            className="h-10 min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#a7b1a8]"
          />
        </div>

        {visibleCategories.length === 0 ? (
          <EmptyState
            title="No categories found"
            description="Create a category or change your search."
          />
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {visibleCategories.map((category) => (
              <div
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#294638]">
                      {category.name}
                    </p>
                    <StatusPill active={category.active} />
                  </div>

                  <p className="mt-1 text-xs text-[#89968d]">
                    {category.description || "No description"}
                  </p>

                  <p className="mt-1 text-[10px] text-[#a0aaa1]">
                    {category.services?.length ?? 0} service(s) · {category.id}
                  </p>
                </div>

                {canManage && (
                  <div className="flex shrink-0 gap-2">
                    <ActionButton
                      variant="secondary"
                      onClick={() => editCategory(category)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </ActionButton>

                    {category.active && (
                      <ActionButton
                        variant="danger"
                        disabled={pending}
                        onClick={() => deactivate(category)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </ActionButton>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Services                                                                   */
/* -------------------------------------------------------------------------- */

function ServicesSection({
  categories,
  services,
  canManage,
}: {
  categories: CatalogueCategory[];
  services: CatalogueServiceItem[];
  canManage: boolean;
}) {
  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deactivateMutation = useDeactivateService();

  const [editing, setEditing] = useState<CatalogueServiceItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const visibleServices = services.filter((service) => {
    const matchesCategory =
      !filterCategory || service.categoryId === filterCategory;

    const matchesSearch = service.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const pending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deactivateMutation.isPending;

  function resetForm() {
    setEditing(null);
    setName("");
    setDescription("");
    setCategoryId("");
    setError("");
  }

  function editService(service: CatalogueServiceItem) {
    setEditing(service);
    setName(service.name);
    setDescription(service.description ?? "");
    setCategoryId(service.categoryId);
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const request = {
      name: name.trim(),
      description: description.trim(),
      categoryId,
    };

    if (!request.name || !request.categoryId) return;

    const options = {
      onSuccess: resetForm,
      onError: (cause: Error) => setError(cause.message),
    };

    if (editing) {
      updateMutation.mutate(
        {
          serviceItemId: editing.id,
          request,
        },
        options,
      );
    } else {
      createMutation.mutate(request, options);
    }
  }

  function deactivate(service: CatalogueServiceItem) {
    if (!window.confirm(`Deactivate "${service.name}"?`)) return;

    setError("");

    deactivateMutation.mutate(service.id, {
      onError: (cause: Error) => setError(cause.message),
    });
  }

  return (
    <div className="space-y-5">
      {canManage && (
        <Panel
          title={editing ? "Edit service item" : "Create service item"}
          description="A service item belongs to one catalogue category."
        >
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <Field
              label="Service name"
              value={name}
              onChange={setName}
              placeholder="e.g. Pipe installation"
              required
            />

            <SelectField
              label="Category"
              value={categoryId}
              onChange={setCategoryId}
              placeholder="Select a category"
              options={categories
                .filter((category) => category.active)
                .map((category) => ({
                  value: category.id,
                  label: category.name,
                }))}
            />

            <div className="md:col-span-2">
              <TextAreaField
                label="Description"
                value={description}
                onChange={setDescription}
                placeholder="Describe the service item."
              />
            </div>

            {error && (
              <div className="md:col-span-2">
                <ErrorMessage message={error} />
              </div>
            )}

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <ActionButton
                type="submit"
                disabled={pending || !name.trim() || !categoryId}
              >
                {pending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {editing ? "Save changes" : "Create service"}
              </ActionButton>

              {editing && (
                <ActionButton variant="secondary" onClick={resetForm}>
                  Cancel
                </ActionButton>
              )}
            </div>
          </form>
        </Panel>
      )}

      <Panel
        title="Service items"
        description="Manage the individual services customers can request."
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
          <div className="flex items-center gap-2 rounded-lg border border-[#e5ebe4] px-3">
            <Search className="h-4 w-4 text-[#93a096]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search services…"
              className="h-10 min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#a7b1a8]"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            className="h-10 rounded-lg border border-[#e5ebe4] bg-white px-3 text-xs text-[#526b58] outline-none"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {visibleServices.length === 0 ? (
          <EmptyState
            title="No service items found"
            description="Create a service item or adjust the selected category and search."
          />
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {visibleServices.map((service) => (
              <div
                key={service.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#294638]">
                      {service.name}
                    </p>
                    <StatusPill active={service.active} />
                  </div>

                  <p className="mt-1 text-xs text-[#89968d]">
                    {service.categoryName} ·{" "}
                    {service.description || "No description"}
                  </p>

                  <p className="mt-1 text-[10px] text-[#a0aaa1]">
                    {service.requiredSkills?.length ?? 0} required skill(s)
                  </p>
                </div>

                {canManage && (
                  <div className="flex shrink-0 gap-2">
                    <ActionButton
                      variant="secondary"
                      onClick={() => editService(service)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </ActionButton>

                    {service.active && (
                      <ActionButton
                        variant="danger"
                        disabled={pending}
                        onClick={() => deactivate(service)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </ActionButton>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Canonical skills                                                           */
/* -------------------------------------------------------------------------- */

function SkillsSection({
  categories,
  skills,
  canManage,
}: {
  categories: CatalogueCategory[];
  skills: CatalogueSkill[];
  canManage: boolean;
}) {
  const createMutation = useCreateSkill();
  const updateMutation = useUpdateSkill();
  const deactivateMutation = useDeactivateSkill();

  const [editing, setEditing] = useState<CatalogueSkill | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const visibleSkills = skills.filter((skill) => {
    const matchesCategory =
      !filterCategory || skill.categoryId === filterCategory;

    const matchesSearch = skill.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const pending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deactivateMutation.isPending;

  function resetForm() {
    setEditing(null);
    setName("");
    setDescription("");
    setCategoryId("");
    setError("");
  }

  function editSkill(skill: CatalogueSkill) {
    setEditing(skill);
    setName(skill.name);
    setDescription(skill.description ?? "");
    setCategoryId(skill.categoryId);
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const request = {
      categoryId,
      name: name.trim(),
      description: description.trim(),
    };

    if (!request.name || !request.categoryId) return;

    const options = {
      onSuccess: resetForm,
      onError: (cause: Error) => setError(cause.message),
    };

    if (editing) {
      updateMutation.mutate(
        {
          skillId: editing.id,
          request,
        },
        options,
      );
    } else {
      createMutation.mutate(
        {
          categoryId,
          request,
        },
        options,
      );
    }
  }

  function deactivate(skill: CatalogueSkill) {
    if (!window.confirm(`Deactivate canonical skill "${skill.name}"?`)) {
      return;
    }

    setError("");

    deactivateMutation.mutate(skill.id, {
      onError: (cause: Error) => setError(cause.message),
    });
  }

  return (
    <div className="space-y-5">
      {canManage && (
        <Panel
          title={editing ? "Edit canonical skill" : "Create canonical skill"}
          description="Canonical skills are the approved skill vocabulary used by Provia."
        >
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <Field
              label="Skill name"
              value={name}
              onChange={setName}
              placeholder="e.g. Pipe joining"
              required
            />

            <SelectField
              label="Category"
              value={categoryId}
              onChange={setCategoryId}
              placeholder="Select a category"
              options={categories
                .filter((category) => category.active)
                .map((category) => ({
                  value: category.id,
                  label: category.name,
                }))}
            />

            <div className="md:col-span-2">
              <TextAreaField
                label="Description"
                value={description}
                onChange={setDescription}
                placeholder="Describe what this skill covers."
              />
            </div>

            {error && (
              <div className="md:col-span-2">
                <ErrorMessage message={error} />
              </div>
            )}

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <ActionButton
                type="submit"
                disabled={pending || !name.trim() || !categoryId}
              >
                {pending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {editing ? "Save changes" : "Create skill"}
              </ActionButton>

              {editing && (
                <ActionButton variant="secondary" onClick={resetForm}>
                  Cancel
                </ActionButton>
              )}
            </div>
          </form>
        </Panel>
      )}

      <Panel
        title="Canonical skills"
        description="These are the recognised skills that can be associated with providers and service qualifications."
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
          <div className="flex items-center gap-2 rounded-lg border border-[#e5ebe4] px-3">
            <Search className="h-4 w-4 text-[#93a096]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search skills…"
              className="h-10 min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#a7b1a8]"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            className="h-10 rounded-lg border border-[#e5ebe4] bg-white px-3 text-xs text-[#526b58] outline-none"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {visibleSkills.length === 0 ? (
          <EmptyState
            title="No canonical skills found"
            description="Create a canonical skill or adjust your search."
          />
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {visibleSkills.map((skill) => {
              const category = categories.find(
                (item) => item.id === skill.categoryId,
              );

              return (
                <div
                  key={skill.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#294638]">
                        {skill.name}
                      </p>
                      <StatusPill active={skill.active} />
                    </div>

                    <p className="mt-1 text-xs text-[#89968d]">
                      {category?.name ?? "Unknown category"} ·{" "}
                      {skill.description || "No description"}
                    </p>

                    <p className="mt-1 break-all text-[10px] text-[#a0aaa1]">
                      {skill.id}
                    </p>
                  </div>

                  {canManage && (
                    <div className="flex shrink-0 gap-2">
                      <ActionButton
                        variant="secondary"
                        onClick={() => editSkill(skill)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </ActionButton>

                      {skill.active && (
                        <ActionButton
                          variant="danger"
                          disabled={pending}
                          onClick={() => deactivate(skill)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </ActionButton>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Service qualification                                                      */
/* -------------------------------------------------------------------------- */

function QualificationSection({
  services,
  skills,
  canManage,
}: {
  services: CatalogueServiceItem[];
  skills: CatalogueSkill[];
  canManage: boolean;
}) {
  const [serviceItemId, setServiceItemId] = useState("");
  const qualificationQuery = useServiceQualification(serviceItemId);

  const configureMutation = useConfigureQualification();

  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [qualificationRule, setQualificationRule] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /*
   * Populate the editor whenever the selected service's saved
   * qualification is loaded or changes.
   */
  useEffect(() => {
    if (!qualificationQuery.data) return;

    setSelectedSkillIds(
      qualificationQuery.data.requiredSkills.map((skill) => skill.id),
    );

    setQualificationRule(qualificationQuery.data.qualificationRule ?? "");

    setError("");
    setSuccess("");
  }, [qualificationQuery.data]);

  function loadCurrentQualification() {
    if (!qualificationQuery.data) return;

    setSelectedSkillIds(
      qualificationQuery.data.requiredSkills.map((skill) => skill.id),
    );

    setQualificationRule(qualificationQuery.data.qualificationRule ?? "");

    setError("");
    setSuccess("");
  }

  function toggleSkill(skillId: string) {
    setSelectedSkillIds((current) =>
      current.includes(skillId)
        ? current.filter((id) => id !== skillId)
        : [...current, skillId],
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!serviceItemId || selectedSkillIds.length === 0) return;

    configureMutation.mutate(
      {
        serviceItemId,
        request: {
          skillIds: selectedSkillIds,
          qualificationRule: qualificationRule.trim(),
        },
      },
      {
        onSuccess: () => {
          setSuccess("Service qualification updated.");
          void qualificationQuery.refetch();
        },
        onError: (cause: Error) => setError(cause.message),
      },
    );
  }

  const selectedService = services.find(
    (service) => service.id === serviceItemId,
  );

  const relevantSkills = skills.filter(
    (skill) =>
      skill.active &&
      (!selectedService || skill.categoryId === selectedService.categoryId),
  );

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(260px,0.75fr)_minmax(0,1.5fr)]">
      <Panel
        title="Select a service"
        description="Qualification rules are configured separately for each service item."
      >
        <SelectField
          label="Service item"
          value={serviceItemId}
          onChange={(value) => {
            setServiceItemId(value);
            setSelectedSkillIds([]);
            setQualificationRule("");
            setError("");
            setSuccess("");
          }}
          placeholder="Choose a service"
          options={services.map((service) => ({
            value: service.id,
            label: `${service.categoryName} — ${service.name}`,
          }))}
        />

        {selectedService && (
          <div className="mt-4 rounded-xl bg-[#f8faf7] p-4">
            <p className="text-xs font-semibold text-[#405b48]">
              {selectedService.name}
            </p>

            <p className="mt-1 text-[11px] text-[#89968d]">
              {selectedService.description || "No service description"}
            </p>

            <p className="mt-3 text-[10px] text-[#a0aaa1]">
              {selectedService.categoryName}
            </p>
          </div>
        )}
      </Panel>

      <Panel
        title="Qualification configuration"
        description="Choose the canonical skills required for this service and define its qualification rule."
      >
        {!serviceItemId ? (
          <EmptyState
            title="Choose a service first"
            description="Select a service item to view and configure its qualification requirements."
          />
        ) : qualificationQuery.isPending ? (
          <LoadingState label="Loading qualification…" />
        ) : qualificationQuery.isError ? (
          <ErrorMessage
            message={
              qualificationQuery.error instanceof Error
                ? qualificationQuery.error.message
                : "Unable to load qualification."
            }
          />
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold text-[#405b48]">
                  Required canonical skills
                </h3>

                <span className="text-[10px] text-[#89968d]">
                  {selectedSkillIds.length} selected
                </span>
              </div>

              {relevantSkills.length === 0 ? (
                <EmptyState
                  title="No active skills in this category"
                  description="Create canonical skills in the service's category before configuring its qualification."
                />
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {relevantSkills.map((skill) => (
                    <label
                      key={skill.id}
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#e5ebe4] px-3 py-3 transition hover:bg-[#f8faf7]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSkillIds.includes(skill.id)}
                        onChange={() => toggleSkill(skill.id)}
                        className="mt-0.5 accent-[#214c39]"
                      />

                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[#405b48]">
                          {skill.name}
                        </span>

                        <span className="mt-1 block text-[10px] leading-4 text-[#89968d]">
                          {skill.description || "No description"}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <TextAreaField
              label="Qualification rule"
              value={qualificationRule}
              onChange={setQualificationRule}
              placeholder="Describe the qualification requirements for this service."
            />

            {error && <ErrorMessage message={error} />}

            {success && (
              <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">
                {success}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {canManage && (
                <ActionButton
                  type="submit"
                  disabled={
                    configureMutation.isPending || selectedSkillIds.length === 0
                  }
                >
                  {configureMutation.isPending ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Save qualification
                </ActionButton>
              )}

              <ActionButton
                variant="secondary"
                onClick={loadCurrentQualification}
                disabled={!qualificationQuery.data}
              >
                Load saved values
              </ActionButton>
            </div>

            {!canManage && (
              <p className="text-[11px] text-[#89968d]">
                You have read-only access to qualification rules.
              </p>
            )}
          </form>
        )}
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Provider skill proposals                                                   */
/* -------------------------------------------------------------------------- */

function ProposalsSection({
  categories,
  skills,
  canManage,
}: {
  categories: CatalogueCategory[];
  skills: CatalogueSkill[];
  canManage: boolean;
}) {
  const [status, setStatus] = useState("PENDING_REVIEW");
  const [selectedId, setSelectedId] = useState("");
  const [canonicalSkillId, setCanonicalSkillId] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [decision, setDecision] = useState<SkillProposalDecision>("APPROVED");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const proposalsQuery = useSkillProposals(status || undefined);
  const reviewMutation = useReviewSkillProposal();

  const proposals = proposalsQuery.data ?? [];

  const selectedProposal = proposals.find(
    (proposal) => proposal.id === selectedId,
  );

  const selectedCategory = categories.find(
    (category) => category.id === selectedProposal?.categoryId,
  );

  const categorySkills = skills.filter(
    (skill) =>
      skill.active && skill.categoryId === selectedProposal?.categoryId,
  );

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedProposal) return;

    if (
      (decision === "APPROVED" || decision === "DUPLICATE") &&
      !canonicalSkillId
    ) {
      setError("Select a canonical skill for this decision.");
      return;
    }

    reviewMutation.mutate(
      {
        proposalId: selectedProposal.id,
        request: {
          status: decision,
          canonicalSkillId: decision === "REJECTED" ? null : canonicalSkillId,
          reviewNote: reviewNote.trim(),
        },
      },
      {
        onSuccess: () => {
          setSuccess("Proposal review decision recorded.");
          setSelectedId("");
          setCanonicalSkillId("");
          setReviewNote("");
          void proposalsQuery.refetch();
        },
        onError: (cause: Error) => setError(cause.message),
      },
    );
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Provider skill proposals"
        description="Review provider-submitted skills and map accepted proposals to the canonical skill catalogue."
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="min-w-52 flex-1">
            <span className="text-xs font-semibold text-[#405b48]">
              Proposal status
            </span>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setSelectedId("");
                setError("");
                setSuccess("");
              }}
              className="mt-2 h-10 w-full rounded-lg border border-[#e0e8de] bg-white px-3 text-xs text-[#405b48] outline-none focus:border-[#789a80]"
            >
              <option value="">All statuses</option>
              <option value="PENDING_REVIEW">Pending review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="DUPLICATE">Duplicate</option>
            </select>
          </label>

          <div className="flex items-center gap-2 pt-5">
            <span className="text-xs text-[#89968d]">
              {proposals.length} record(s)
            </span>

            <ActionButton
              variant="secondary"
              onClick={() => proposalsQuery.refetch()}
              disabled={proposalsQuery.isFetching}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  proposalsQuery.isFetching ? "animate-spin" : ""
                }`}
              />
              Refresh
            </ActionButton>
          </div>
        </div>
      </Panel>

      {proposalsQuery.isError && (
        <ErrorMessage
          message={
            proposalsQuery.error instanceof Error
              ? proposalsQuery.error.message
              : "Unable to load provider skill proposals."
          }
        />
      )}

      {proposalsQuery.isPending ? (
        <LoadingState label="Loading skill proposals…" />
      ) : proposals.length === 0 ? (
        <EmptyState
          title="No proposals found"
          description="There are no provider skill proposals for the selected status."
        />
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)]">
          <section className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
            <div className="border-b border-[#edf0eb] px-4 py-4">
              <h3 className="text-sm font-semibold text-[#294638]">
                Proposal queue
              </h3>
            </div>

            <div className="max-h-[700px] divide-y divide-[#edf0eb] overflow-y-auto">
              {proposals.map((proposal) => {
                const category = categories.find(
                  (item) => item.id === proposal.categoryId,
                );

                return (
                  <button
                    type="button"
                    key={proposal.id}
                    onClick={() => {
                      setSelectedId(proposal.id);
                      setCanonicalSkillId(proposal.canonicalSkillId ?? "");
                      setReviewNote(proposal.reviewNote ?? "");
                      setError("");
                      setSuccess("");
                    }}
                    className={`w-full px-4 py-4 text-left transition hover:bg-[#fafcf9] ${
                      selectedId === proposal.id ? "bg-[#f2f7f1]" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#294638]">
                        {proposal.proposedSkillName}
                      </p>

                      <ProposalStatus status={proposal.status} />
                    </div>

                    <p className="mt-1 text-xs text-[#89968d]">
                      {category?.name ?? "Unknown category"}
                    </p>

                    <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-[#829087]">
                      {proposal.description || "No proposal description"}
                    </p>

                    <p className="mt-2 text-[10px] text-[#a0aaa1]">
                      Submitted {formatDate(proposal.createdAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e7ece5] bg-white p-5">
            {!selectedProposal ? (
              <EmptyState
                title="Select a proposal"
                description="Choose a proposal from the queue to inspect it and record a decision."
              />
            ) : (
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#92a095]">
                    Proposal details
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#294638]">
                      {selectedProposal.proposedSkillName}
                    </h3>

                    <ProposalStatus status={selectedProposal.status} />
                  </div>

                  <p className="mt-1 text-xs text-[#89968d]">
                    {selectedCategory?.name ?? "Unknown category"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#f8faf7] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
                    Description
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#65756a]">
                    {selectedProposal.description || "No description supplied."}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] text-[#94a096]">Provider ID</p>

                    <p className="mt-1 break-all text-[11px] text-[#526b58]">
                      {selectedProposal.providerId}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#94a096]">Submitted</p>

                    <p className="mt-1 text-[11px] text-[#526b58]">
                      {formatDate(selectedProposal.createdAt)}
                    </p>
                  </div>
                </div>

                {selectedProposal.canonicalSkillId && (
                  <div>
                    <p className="text-[10px] text-[#94a096]">
                      Existing canonical skill
                    </p>

                    <p className="mt-1 break-all text-[11px] text-[#526b58]">
                      {selectedProposal.canonicalSkillId}
                    </p>
                  </div>
                )}

                {selectedProposal.status === "PENDING_REVIEW" && canManage ? (
                  <form
                    onSubmit={submitReview}
                    className="space-y-4 border-t border-[#edf0eb] pt-5"
                  >
                    <SelectField
                      label="Review decision"
                      value={decision}
                      onChange={(value) =>
                        setDecision(value as SkillProposalDecision)
                      }
                      placeholder="Select a decision"
                      options={[
                        {
                          value: "APPROVED",
                          label: "Approve proposal",
                        },
                        {
                          value: "REJECTED",
                          label: "Reject proposal",
                        },
                        {
                          value: "DUPLICATE",
                          label: "Mark as duplicate",
                        },
                      ]}
                    />

                    {(decision === "APPROVED" || decision === "DUPLICATE") && (
                      <SelectField
                        label="Canonical skill"
                        value={canonicalSkillId}
                        onChange={setCanonicalSkillId}
                        placeholder="Select the canonical skill"
                        options={categorySkills.map((skill) => ({
                          value: skill.id,
                          label: skill.name,
                        }))}
                      />
                    )}

                    <TextAreaField
                      label="Review note"
                      value={reviewNote}
                      onChange={setReviewNote}
                      placeholder="Explain the decision or provide guidance to the provider."
                    />

                    {error && <ErrorMessage message={error} />}

                    <ActionButton
                      type="submit"
                      disabled={
                        reviewMutation.isPending ||
                        ((decision === "APPROVED" ||
                          decision === "DUPLICATE") &&
                          !canonicalSkillId)
                      }
                    >
                      {reviewMutation.isPending ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                      Submit review
                    </ActionButton>
                  </form>
                ) : (
                  <div className="rounded-lg border border-[#edf0eb] px-3 py-3 text-xs text-[#7d8c80]">
                    {selectedProposal.status !== "PENDING_REVIEW"
                      ? "This proposal has already been reviewed."
                      : "You have read-only access to skill proposals."}

                    {selectedProposal.reviewNote && (
                      <p className="mt-2 whitespace-pre-wrap">
                        Review note: {selectedProposal.reviewNote}
                      </p>
                    )}
                  </div>
                )}

                {success && (
                  <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">
                    {success}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Catalogue page                                                             */
/* -------------------------------------------------------------------------- */

export function CataloguePage() {
  const { hasPermission } = useAdminSession();

  const canRead = hasPermission("CATALOG_READ");
  const canManage = hasPermission("CATALOG_MANAGE");

  const [activeTab, setActiveTab] = useState<CatalogueTab>("categories");

  const categoriesQuery = useCatalogueCategories(undefined, canRead);

  const servicesQuery = useCatalogueServices(undefined, undefined, canRead);

  const skillsQuery = useCatalogueSkills(undefined, undefined, canRead);

  const categories = categoriesQuery.data ?? [];
  const services = servicesQuery.data ?? [];
  const skills = skillsQuery.data ?? [];

  const isLoading =
    categoriesQuery.isPending ||
    servicesQuery.isPending ||
    skillsQuery.isPending;

  const firstError =
    categoriesQuery.error || servicesQuery.error || skillsQuery.error;

  const activeCategoryCount = useMemo(
    () => categories.filter((category) => category.active).length,
    [categories],
  );

  const activeServiceCount = useMemo(
    () => services.filter((service) => service.active).length,
    [services],
  );

  const activeSkillCount = useMemo(
    () => skills.filter((skill) => skill.active).length,
    [skills],
  );

  if (!canRead) {
    return (
      <div className="rounded-2xl border border-[#e7ece5] bg-white p-8 text-center">
        <ShieldCheck className="mx-auto h-8 w-8 text-[#a2b0a4]" />

        <h2 className="mt-3 text-sm font-semibold text-[#294638]">
          Permission required
        </h2>

        <p className="mt-1 text-xs text-[#89968d]">
          You need CATALOG_READ permission to access catalogue administration.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#829487]">
            Platform configuration
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#234333]">
            Catalogue administration
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-[#87948a]">
            Manage service categories, service items, canonical skills,
            qualification requirements, and provider skill proposals.
          </p>
        </div>

        <ActionButton
          variant="secondary"
          onClick={() => {
            void categoriesQuery.refetch();
            void servicesQuery.refetch();
            void skillsQuery.refetch();
          }}
          disabled={
            categoriesQuery.isFetching ||
            servicesQuery.isFetching ||
            skillsQuery.isFetching
          }
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
          Refresh catalogue
        </ActionButton>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">
            Active categories
          </p>

          <p className="mt-2 text-2xl font-semibold text-[#294638]">
            {activeCategoryCount}
          </p>
        </div>

        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">
            Active services
          </p>

          <p className="mt-2 text-2xl font-semibold text-[#294638]">
            {activeServiceCount}
          </p>
        </div>

        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">
            Active canonical skills
          </p>

          <p className="mt-2 text-2xl font-semibold text-[#294638]">
            {activeSkillCount}
          </p>
        </div>
      </div>

      {firstError && (
        <ErrorMessage
          message={
            firstError instanceof Error
              ? firstError.message
              : "Unable to load catalogue data."
          }
        />
      )}

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-[#e7ece5] bg-white p-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                selected
                  ? "bg-[#214c39] text-white"
                  : "text-[#718176] hover:bg-[#f4f8f3] hover:text-[#294638]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <>
          {activeTab === "categories" && (
            <CategoriesSection categories={categories} canManage={canManage} />
          )}

          {activeTab === "services" && (
            <ServicesSection
              categories={categories}
              services={services}
              canManage={canManage}
            />
          )}

          {activeTab === "skills" && (
            <SkillsSection
              categories={categories}
              skills={skills}
              canManage={canManage}
            />
          )}

          {activeTab === "qualification" && (
            <QualificationSection
              services={services}
              skills={skills}
              canManage={canManage}
            />
          )}

          {activeTab === "proposals" && (
            <ProposalsSection
              categories={categories}
              skills={skills}
              canManage={canManage}
            />
          )}
        </>
      )}
    </div>
  );
}
