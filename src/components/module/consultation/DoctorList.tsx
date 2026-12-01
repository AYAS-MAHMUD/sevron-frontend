"use client"


import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getAllSpecialties, getDoctors } from "@/services/doctor.service"
import { IDoctor, ISpecialty } from "@/types/doctor.types"

import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 12
const SPECIALTIES_FILTER_KEY = "specialties.specialty.title"
const APPOINTMENT_FEE_FILTER_KEY = "appointmentFee"
const CONSULTATION_ALLOWED_QUERY_KEYS = new Set([
  "page",
  "limit",
  "sortBy",
  "sortOrder",
  "searchTerm",
  "gender",
  SPECIALTIES_FILTER_KEY,
  `${APPOINTMENT_FEE_FILTER_KEY}[gte]`,
  `${APPOINTMENT_FEE_FILTER_KEY}[lte]`,
])

const getSanitizedConsultationQueryString = (queryString: string) => {
  const currentParams = new URLSearchParams(queryString)
  const sanitizedParams = new URLSearchParams()

  currentParams.forEach((value, key) => {
    if (!CONSULTATION_ALLOWED_QUERY_KEYS.has(key)) {
      return
    }

    const normalizedValue = value.trim()
    if (!normalizedValue) {
      return
    }

    if (key === SPECIALTIES_FILTER_KEY) {
      sanitizedParams.append(key, normalizedValue)
      return
    }

    sanitizedParams.set(key, normalizedValue)
  })

  return sanitizedParams.toString()
}

const getDoctorInitials = (name: string) => {
  const parts = name.trim().split(/\s+/)
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "")
  return initials.join("") || "DR"
}

const Pagination = ({
  currentPage,
  totalPages,
  isLoading,
  onPageChange,
}: {
  currentPage: number
  totalPages: number
  isLoading: boolean
  onPageChange: (page: number) => void
}) => {
  if (totalPages <= 1) {
    return null
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
  className=""
  type="button"
  variant="outline"
  onClick={() => onPageChange(currentPage - 1)}
  disabled={isLoading || currentPage <= 1}
>
  Prev
</Button>

      {pageNumbers.map((page) => (
        <Button
        className=""
          key={page}
          type="button"
          variant={page === currentPage ? "default" : "outline"}
          onClick={() => onPageChange(page)}
          disabled={isLoading}
        >
          {page}
        </Button>
      ))}

      <Button
      className=""
        type="button"
        variant="outline"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={isLoading || currentPage >= totalPages}
      >
        Next
      </Button>
    </div>
  )
}

const DoctorsList = ({
  initialQueryString,
  isAuthenticated,
  viewerRole,
}: {
  initialQueryString: string
  isAuthenticated: boolean
  viewerRole?: string | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const searchParamsString = searchParams.toString()
  const currentParams = useMemo(() => new URLSearchParams(searchParamsString), [searchParamsString])
  const initialParams = useMemo(() => new URLSearchParams(initialQueryString), [initialQueryString])

  const updateQueryParams = useCallback((
    updates: Record<string, string | string[] | null>,
    resetPage = true,
  ) => {
    const params = new URLSearchParams(searchParamsString)

    Object.entries(updates).forEach(([key, value]) => {
      params.delete(key)

      if (Array.isArray(value)) {
        value.forEach((entry) => params.append(key, entry))
      } else if (value !== null && value.trim()) {
        params.set(key, value.trim())
      }
    })

    if (resetPage && !Object.hasOwn(updates, "page")) {
      params.delete("page")
    }

    const queryString = getSanitizedConsultationQueryString(params.toString())
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false })
  }, [pathname, router, searchParamsString])

  const [searchTerm, setSearchTerm] = useState(
    () => initialParams.get("searchTerm") ?? "",
  )
  const [feeMin, setFeeMin] = useState(
    () => initialParams.get(`${APPOINTMENT_FEE_FILTER_KEY}[gte]`) ?? "",
  )
  const [feeMax, setFeeMax] = useState(
    () => initialParams.get(`${APPOINTMENT_FEE_FILTER_KEY}[lte]`) ?? "",
  )

  useEffect(() => {
    setSearchTerm(currentParams.get("searchTerm") ?? "")
    setFeeMin(currentParams.get(`${APPOINTMENT_FEE_FILTER_KEY}[gte]`) ?? "")
    setFeeMax(currentParams.get(`${APPOINTMENT_FEE_FILTER_KEY}[lte]`) ?? "")
  }, [currentParams])

  useEffect(() => {
    const normalizedSearchTerm = searchTerm.trim()
    if (normalizedSearchTerm === (currentParams.get("searchTerm") ?? "")) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      updateQueryParams({ searchTerm: normalizedSearchTerm || null })
    }, 700)

    return () => window.clearTimeout(timeoutId)
  }, [currentParams, searchTerm, updateQueryParams])

  const queryString = useMemo(
    () => getSanitizedConsultationQueryString(searchParamsString),
    [searchParamsString],
  )

  const { data: doctorsResponse, isLoading, isFetching } = useQuery({
    queryKey: ["doctors", queryString],
    queryFn: () => getDoctors(queryString),
  })

  const { data: specialtiesResponse } = useQuery({
    queryKey: ["specialties"],
    queryFn: getAllSpecialties,
    staleTime: 1000 * 60 * 60 * 6,
    gcTime: 1000 * 60 * 60 * 24,
  })

  const doctors = doctorsResponse?.data ?? []
  const meta = doctorsResponse?.meta
  const specialties = useMemo(() => specialtiesResponse?.data ?? [], [specialtiesResponse?.data])
  const isBusy = isLoading || isFetching
  const currentPageValue = Number(currentParams.get("page"))
  const currentPage = Number.isInteger(currentPageValue) && currentPageValue > 0
    ? currentPageValue
    : DEFAULT_PAGE
  const pageSizeValue = Number(currentParams.get("limit"))
  const pageSize = Number.isInteger(pageSizeValue) && pageSizeValue > 0
    ? pageSizeValue
    : DEFAULT_LIMIT
  const selectedSpecialties = currentParams.getAll(SPECIALTIES_FILTER_KEY)
  const selectedSort = currentParams.get("sortBy") && currentParams.get("sortOrder")
    ? `${currentParams.get("sortBy")}:${currentParams.get("sortOrder")}`
    : "default"

  return (
    <section className="space-y-6 pb-8">
      <div className="relative overflow-hidden rounded-2xl border bg-linear-to-br from-cyan-50 via-white to-blue-50 p-6">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-200/30 blur-2xl" />
        <div className="absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-cyan-200/30 blur-2xl" />
        <div className="relative space-y-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Consult With Our Specialists</h1>
          <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">
            Discover trusted doctors, compare experience and fees, and open detailed profiles to find the right specialist.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start gap-3">
          <input
            type="search"
            className="h-9 min-w-56 flex-1 rounded-md border bg-background px-3 text-sm"
            placeholder="Search doctor by name, qualification, email..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.currentTarget.value)}
            disabled={isBusy}
          />

          <Select
            value={currentParams.get("gender") ?? "all"}
            onValueChange={(value) => {
              updateQueryParams({ gender: value === "all" ? null : value })
            }}
          >
            <SelectTrigger className="w-40" disabled={isBusy}>
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All genders</SelectItem>
              <SelectItem value="MALE">Male</SelectItem>
              <SelectItem value="FEMALE">Female</SelectItem>
              <SelectItem value="OTHER">Other</SelectItem>
            </SelectContent>
          </Select>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort</span>
            <Select
              value={selectedSort}
              onValueChange={(value) => {
                if (value === null || value === "default") {
                  updateQueryParams({ sortBy: null, sortOrder: null })
                  return
                }

                const [sortBy, sortOrder] = value.split(":")
                if (!sortBy || (sortOrder !== "asc" && sortOrder !== "desc")) {
                  return
                }
                updateQueryParams({ sortBy, sortOrder })
              }}
            >
              <SelectTrigger className="w-55" disabled={isBusy}>
                <SelectValue placeholder="Sort doctors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="averageRating:desc">Rating (High to Low)</SelectItem>
                <SelectItem value="appointmentFee:asc">Fee (Low to High)</SelectItem>
                <SelectItem value="experience:desc">Experience (High to Low)</SelectItem>
                <SelectItem value="createdAt:desc">Newest</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <form
          className="mt-4 grid gap-4 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault()
            updateQueryParams({
              [`${APPOINTMENT_FEE_FILTER_KEY}[gte]`]: feeMin || null,
              [`${APPOINTMENT_FEE_FILTER_KEY}[lte]`]: feeMax || null,
            })
          }}
        >
          <fieldset className="space-y-2 sm:col-span-2">
            <legend className="text-sm font-medium">Specialties</legend>
            <div className="flex max-h-32 flex-wrap gap-x-4 gap-y-2 overflow-y-auto">
              {specialties.map((specialty: ISpecialty) => (
                <label key={specialty.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedSpecialties.includes(specialty.title)}
                    disabled={isBusy}
                    onChange={(event) => {
                      const nextSpecialties = event.currentTarget.checked
                        ? [...selectedSpecialties, specialty.title]
                        : selectedSpecialties.filter((title) => title !== specialty.title)
                      updateQueryParams({ [SPECIALTIES_FILTER_KEY]: nextSpecialties })
                    }}
                  />
                  {specialty.title}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <label htmlFor="doctor-fee-min" className="text-sm font-medium">Minimum fee</label>
            <input
              id="doctor-fee-min"
              type="number"
              min="0"
              step="0.01"
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
              value={feeMin}
              onChange={(event) => setFeeMin(event.currentTarget.value)}
              disabled={isBusy}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="doctor-fee-max" className="text-sm font-medium">Maximum fee</label>
            <input
              id="doctor-fee-max"
              type="number"
              min="0"
              step="0.01"
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
              value={feeMax}
              onChange={(event) => setFeeMax(event.currentTarget.value)}
              disabled={isBusy}
            />
          </div>

          <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-4">
            <Button className="" type="submit" variant="outline" disabled={isBusy}>
              Apply fee range
            </Button>
            <Button
              className=""
              type="button"
              variant="ghost"
              disabled={isBusy}
              onClick={() => {
                setFeeMin("")
                setFeeMax("")
                updateQueryParams({
                  gender: null,
                  [SPECIALTIES_FILTER_KEY]: [],
                  [`${APPOINTMENT_FEE_FILTER_KEY}[gte]`]: null,
                  [`${APPOINTMENT_FEE_FILTER_KEY}[lte]`]: null,
                })
              }}
            >
              Clear filters
            </Button>
          </div>
        </form>
      </div>

      {isBusy && (
        <div className="rounded-md border p-4 text-sm text-muted-foreground">
          Loading doctors...
        </div>
      )}

      {!isBusy && doctors.length === 0 && (
        <div className="rounded-md border p-6 text-center text-sm text-muted-foreground">
          No doctors found for your current search/filter.
        </div>
      )}

      {!isBusy && doctors.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {doctors.map((doctor: IDoctor) => {
              const specialtiesList = doctor.specialties?.map((item) => item.specialty.title) ?? []

              return (
                <article
                  key={String(doctor.id)}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="pointer-events-none absolute left-0 top-0 h-1 w-full bg-linear-to-r from-cyan-500 via-sky-500 to-blue-500 opacity-80" />
                  <div className="flex items-start gap-3">
                    <Avatar className="size-14 ring-2 ring-blue-100">
                      <AvatarImage src={doctor.profilePhoto} alt={doctor.name} />
                      <AvatarFallback>{getDoctorInitials(doctor.name)}</AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 space-y-1">
                      <h3 className="truncate text-base font-semibold">{doctor.name}</h3>
                      <p className="truncate text-xs text-muted-foreground">{doctor.designation || "N/A"}</p>
                      <p className="text-xs text-muted-foreground">{doctor.currentWorkingPlace || "N/A"}</p>
                      <p className="truncate text-xs text-muted-foreground">{doctor.email || "N/A"}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2 rounded-lg bg-muted/40 p-3 text-sm">
                    <p>
                      <span className="font-medium">Experience:</span> {doctor.experience ?? 0} years
                    </p>
                    <p>
                      <span className="font-medium">Fee:</span> ${doctor.appointmentFee?.toFixed(2) ?? "N/A"}
                    </p>
                    <p>
                      <span className="font-medium">Rating:</span> {doctor.averageRating?.toFixed(1) ?? "0.0"}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {specialtiesList.length > 0 ? (
                      specialtiesList.slice(0, 3).map((title) => (
                        <Badge key={`${doctor.id}-${title}`} variant="secondary">
                          {title}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="secondary">No specialties</Badge>
                    )}
                  </div>

                  <div className="mt-auto pt-5">
                    <Button asChild className="w-full">
                      <Link href={`/consultation/doctor/${doctor.id}`}>
                        View Details
                      </Link>
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="space-y-3 pt-2">
            <Pagination
              currentPage={currentPage}
              totalPages={meta?.totalPages ?? 1}
              isLoading={isBusy}
              onPageChange={(page) => updateQueryParams({
                page: String(page),
                limit: String(pageSize),
              }, false)}
            />

            <p className="text-center text-sm text-muted-foreground">
              Total {meta?.total ?? doctors.length} doctors
            </p>
          </div>
        </>
      )}
    </section>
  )
}

export default DoctorsList