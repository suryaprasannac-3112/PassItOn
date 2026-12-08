package com.passiton.dto;

import com.passiton.model.ItemCondition;
import com.passiton.model.ListingType;
import com.passiton.model.ResourceCategory;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class ResourceCreateRequest {

    @NotBlank(message = "Resource title is required")
    @Size(max = 200, message = "Title must not exceed 200 characters")
    private String title;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    @NotBlank(message = "Course code is required (e.g., CS101, EE204)")
    @Size(max = 50)
    private String courseCode;

    @NotBlank(message = "Department is required")
    @Size(max = 100)
    private String department;

    @NotNull(message = "Resource category is required")
    private ResourceCategory category;

    @NotNull(message = "Listing type is required (Download, Borrow, Exchange, or Buy)")
    private ListingType listingType;

    private ItemCondition conditionStatus = ItemCondition.GOOD;

    private BigDecimal price;

    private String location;

    @NotNull(message = "You must confirm you have the right to share this material")
    @AssertTrue(message = "You must confirm that this material complies with campus copyright & academic honor policies")
    private Boolean copyrightConfirmed;

    private com.passiton.model.ResourceVisibility visibility = com.passiton.model.ResourceVisibility.CAMPUS;
    private Boolean facultyOnly = false;

    public ResourceCreateRequest() {}

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public ResourceCategory getCategory() {
        return category;
    }

    public void setCategory(ResourceCategory category) {
        this.category = category;
    }

    public ListingType getListingType() {
        return listingType;
    }

    public void setListingType(ListingType listingType) {
        this.listingType = listingType;
    }

    public ItemCondition getConditionStatus() {
        return conditionStatus;
    }

    public void setConditionStatus(ItemCondition conditionStatus) {
        this.conditionStatus = conditionStatus;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Boolean getCopyrightConfirmed() {
        return copyrightConfirmed;
    }

    public void setCopyrightConfirmed(Boolean copyrightConfirmed) {
        this.copyrightConfirmed = copyrightConfirmed;
    }

    public com.passiton.model.ResourceVisibility getVisibility() {
        return visibility;
    }

    public void setVisibility(com.passiton.model.ResourceVisibility visibility) {
        this.visibility = visibility;
    }

    public Boolean getFacultyOnly() {
        return facultyOnly;
    }

    public void setFacultyOnly(Boolean facultyOnly) {
        this.facultyOnly = facultyOnly;
    }
}
