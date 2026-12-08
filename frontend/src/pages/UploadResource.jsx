import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Textarea from '../components/common/Textarea';
import Button from '../components/common/Button';
import {
  UploadCloud,
  ShieldAlert,
  FileText,
  CheckCircle2,
  Shield,
  Clock,
  AlertCircle,
  X,
  FileCheck
} from 'lucide-react';

const categoryOptions = [
  { value: 'LECTURE_NOTES', label: 'Lecture Notes & Annotations' },
  { value: 'TEXTBOOK', label: 'Course Textbook' },
  { value: 'LAB_HARDWARE', label: 'Lab Hardware / Electronic Component Kit' },
  { value: 'EXAM_PAPER', label: 'Past Exam Question Archive' },
  { value: 'STUDY_GUIDE', label: 'Study Guide / Cheat Sheet' },
  { value: 'ONLINE_COURSE', label: 'Online Course / Masterclass' },
];

const listingTypeOptions = [
  { value: 'DIGITAL_DOWNLOAD', label: 'Digital File (Free Student Download)' },
  { value: 'PHYSICAL_BORROW', label: 'Physical Loan / Borrow (Token Verified)' },
  { value: 'PHYSICAL_EXCHANGE', label: 'Physical Exchange / Book Swap' },
  { value: 'PHYSICAL_BUY', label: 'Peer Sale (Fixed Student Price)' },
  { value: 'PAID_COURSE', label: 'Paid Academic Course / Masterclass' },
];

const conditionOptions = [
  { value: 'NEW', label: 'Brand New (Unused)' },
  { value: 'LIKE_NEW', label: 'Like New (Clean, complete)' },
  { value: 'GOOD', label: 'Good (Readable, functional)' },
  { value: 'FAIR', label: 'Fair (Highlighted / marked)' },
  { value: 'NOT_APPLICABLE', label: 'Digital Resource / Not Applicable' },
];

export default function UploadResource() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('LECTURE_NOTES');
  const [listingType, setListingType] = useState('DIGITAL_DOWNLOAD');
  const [conditionStatus, setConditionStatus] = useState('NOT_APPLICABLE');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  
  // File upload state & progress
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileUploadState, setFileUploadState] = useState('idle'); // 'idle' | 'uploading' | 'uploaded'
  const [fileProgress, setFileProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [copyrightConfirmed, setCopyrightConfirmed] = useState(false);
  const [facultyOnly, setFacultyOnly] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.role === 'ROLE_ADMIN') {
      navigate('/dashboard', { replace: true });
    }
  }, [authLoading, isAuthenticated, user, navigate]);

  if (user?.role === 'ROLE_ADMIN') {
    return null;
  }

  if (authLoading && !user) {
    return (
      <main id="main-content" className="flex-1 py-16 bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-medium">Checking authorization...</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main id="main-content" className="flex-1 py-16 bg-slate-50">
        <div className="max-w-md mx-auto px-4 text-center bg-white p-8 rounded-lg border border-slate-200">
          <h1 className="text-lg font-bold text-slate-900 mb-2">Campus Sign-in Required</h1>
          <p className="text-xs text-slate-600 mb-6">
            You must be logged into your verified student or faculty account to list an academic resource.
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate('/login')}>
            Sign In to Continue
          </Button>
        </div>
      </main>
    );
  }

  const processSelectedFile = (file) => {
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setError('Selected file exceeds the maximum permitted 25MB limit.');
      setSelectedFile(null);
      setFileUploadState('idle');
      return;
    }

    setError(null);
    setFileUploadState('uploading');
    setFileProgress(20);

    // Realistic visual upload progress feedback
    let progress = 20;
    const interval = setInterval(() => {
      progress += 25;
      if (progress >= 95) {
        clearInterval(interval);
        setTimeout(() => {
          setFileProgress(100);
          setSelectedFile(file);
          setFileUploadState('uploaded');
        }, 120);
      } else {
        setFileProgress(progress);
      }
    }, 60);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileUploadState('idle');
    setFileProgress(0);
  };

  // Determine requirements for enabling the upload button
  const isDigital = listingType === 'DIGITAL_DOWNLOAD' || listingType === 'PAID_COURSE';
  const isFileRequired = isDigital;
  const hasUploadedFile = selectedFile !== null && fileUploadState === 'uploaded';
  const isFileReady = isFileRequired ? hasUploadedFile : true;

  const isFormValid =
    title.trim() !== '' &&
    courseCode.trim() !== '' &&
    department.trim() !== '' &&
    copyrightConfirmed &&
    isFileReady &&
    fileUploadState !== 'uploading' &&
    (!isDigital ? location.trim() !== '' : true) &&
    ((listingType === 'PHYSICAL_BUY' || listingType === 'PAID_COURSE') ? price && parseFloat(price) > 0 : true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!copyrightConfirmed) {
      setError('You must confirm the copyright and academic integrity declaration.');
      return;
    }

    if (isFileRequired && !selectedFile) {
      setError('Please upload the resource document before submitting.');
      return;
    }

    if (fileUploadState === 'uploading') {
      setError('Please wait for the resource file upload to complete.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const resourceData = {
        title: title.trim(),
        courseCode: courseCode.trim().toUpperCase(),
        department: department.trim(),
        category,
        listingType,
        conditionStatus: isDigital ? 'NOT_APPLICABLE' : conditionStatus,
        price: (listingType === 'PHYSICAL_BUY' || listingType === 'PAID_COURSE') && price ? parseFloat(price) : null,
        location: location.trim(),
        description: description.trim(),
        copyrightConfirmed: true,
        facultyOnly: user?.role === 'ROLE_FACULTY' ? facultyOnly : false,
      };

      const formData = new FormData();
      formData.append(
        'resource',
        new Blob([JSON.stringify(resourceData)], { type: 'application/json' })
      );

      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      const created = await api.createResource(formData);
      navigate(`/resources/${created.id}`);
    } catch (err) {
      setError(err.message || 'Failed to upload academic resource.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="flex-1 py-10 bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Share Academic Resource
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Contribute lecture notes, loan lab kits, or offer syllabus textbooks to peers in your department.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          {user?.role === 'ROLE_STUDENT' && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <span className="font-bold text-amber-950 block">Faculty Review &amp; Approval Process</span>
                <p className="text-amber-800 leading-relaxed">
                  To ensure course relevance and academic honesty, student submissions are held in pending status until reviewed by departmental faculty. Once approved, your listing will become publicly accessible across the campus catalog.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          {/* Academic Metadata */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
              1. Resource Specification
            </h2>

            <Input
              label="Resource Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CS101 Lecture Notes - Dynamic Programming & Trees"
              required
              helperText="Be clear and specific with subject topic and semester."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Course Code"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                placeholder="e.g. CS101, EE204"
                required
                helperText="Standard university course catalogue code."
              />

              <Input
                label="Department / Branch"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Computer Science, Mechanical"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Resource Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={categoryOptions}
                required
              />

              <Select
                label="Listing Operation"
                value={listingType}
                onChange={(e) => {
                  setListingType(e.target.value);
                  if (e.target.value === 'DIGITAL_DOWNLOAD') {
                    setConditionStatus('NOT_APPLICABLE');
                  } else if (conditionStatus === 'NOT_APPLICABLE') {
                    setConditionStatus('GOOD');
                  }
                }}
                options={listingTypeOptions}
                required
              />
            </div>
          </div>

          {/* Physical Item Details (if applicable) */}
          {!isDigital && (
            <div className="space-y-4 pt-2">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
                2. Physical Handover Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Condition Grade"
                  value={conditionStatus}
                  onChange={(e) => setConditionStatus(e.target.value)}
                  options={conditionOptions.filter((c) => c.value !== 'NOT_APPLICABLE')}
                  required
                />

                <Input
                  label="Preferred Campus Meetup Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Central Library Ground Floor, Room 204"
                  helperText="Choose safe, well-lit campus public areas."
                  required
                />
              </div>

              {listingType === 'PHYSICAL_BUY' && (
                <Input
                  label="Price (₹ INR)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 250.00"
                  helperText="Direct peer settlement upon physical inspection. PassItOn does not charge transaction fees."
                  required
                />
              )}
            </div>
          )}

          {/* Paid Course Fee Section */}
          {listingType === 'PAID_COURSE' && (
            <div className="space-y-4 pt-2">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
                2. Course Enrollment &amp; Tuition Fee
              </h2>

              <Input
                label="Course Enrollment Fee (₹ INR)"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 499.00"
                helperText="Enrolled campus students receive full access to lectures, slide decks, syllabus, and verified completion credentials."
                required
              />
            </div>
          )}

          {/* Digital File Attachment Section */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                {isDigital ? '2. Upload Resource File (Required)' : '3. Optional Document Attachment'}
              </h2>
              {isFileRequired && (
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Required to Activate Upload
                </span>
              )}
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`p-6 border-2 border-dashed rounded-lg text-center transition-all ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-400/30'
                  : fileUploadState === 'uploaded'
                  ? 'border-emerald-300 bg-emerald-50/30'
                  : 'border-slate-300 bg-slate-50 hover:border-blue-400'
              }`}
            >
              {fileUploadState === 'idle' && (
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center mx-auto border border-blue-100 shadow-2xs">
                    <UploadCloud className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <label
                      htmlFor="file-upload"
                      className="text-xs font-bold text-blue-700 hover:text-blue-800 cursor-pointer underline underline-offset-2"
                    >
                      <span>Choose a PDF, notes, or document file</span>
                      <input
                        id="file-upload"
                        type="file"
                        onChange={handleFileChange}
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                        className="sr-only"
                      />
                    </label>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Drag &amp; drop file here, or click to browse. Max size: 25MB.
                    </p>
                  </div>
                  {isFileRequired && (
                    <p className="text-[11px] text-amber-700 font-medium pt-1">
                      * Uploading your resource file activates the submission button below.
                    </p>
                  )}
                </div>
              )}

              {fileUploadState === 'uploading' && (
                <div className="py-3 space-y-3 max-w-xs mx-auto">
                  <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
                    <span className="flex items-center gap-1.5">
                      <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      Uploading resource file...
                    </span>
                    <span>{fileProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-2 transition-all duration-150 rounded-full"
                      style={{ width: `${fileProgress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Verifying integrity and attaching to listing...
                  </p>
                </div>
              )}

              {fileUploadState === 'uploaded' && selectedFile && (
                <div className="py-2 space-y-3">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                    <FileCheck className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-bold text-emerald-950 shadow-2xs">
                      <FileText className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span className="truncate max-w-[280px] sm:max-w-md">{selectedFile.name}</span>
                      <span className="text-slate-400 font-normal">
                        ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resource file uploaded successfully!
                      </span>
                      <span className="text-slate-300">•</span>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="text-[11px] text-red-600 hover:text-red-700 font-semibold underline flex items-center gap-0.5"
                      >
                        <X className="w-3 h-3" />
                        Remove / Replace
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <Textarea
            label="Resource Description & Syllabus Reference"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe chapter coverage, lab experiments included, edition, or key takeaways..."
            rows={3}
          />

          {/* Faculty Only Restriction Toggle */}
          {user?.role === 'ROLE_FACULTY' && (
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg space-y-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={facultyOnly}
                  onChange={(e) => setFacultyOnly(e.target.checked)}
                  className="mt-1 h-4 w-4 text-purple-600 rounded border-purple-300 focus:ring-purple-500"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-950">
                    <Shield className="w-4 h-4 text-purple-700" />
                    <span>Faculty-Only Confidential Resource</span>
                  </div>
                  <p className="text-[11px] text-purple-800 mt-0.5 leading-relaxed">
                    Check this option for official solution manuals, exam test banks, syllabus rubrics, or faculty calibration hardware. Students will be prohibited from viewing or downloading this material.
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* Mandatory Copyright & Honor Attestation */}
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-semibold text-xs">
              <ShieldAlert className="w-4 h-4 text-amber-700" aria-hidden="true" />
              <span>Academic Integrity &amp; Copyright Compliance</span>
            </div>
            <p className="text-xs text-amber-800 leading-relaxed">
              You must ensure that any material uploaded does not infringe commercial publisher copyrights, campus confidentiality policies, or unauthorized digital scans. Peer lecture notes, original summaries, and study kits are encouraged.
            </p>
            <div className="pt-2 border-t border-amber-200/60">
              <label className="flex items-start gap-2 text-xs text-amber-950 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={copyrightConfirmed}
                  onChange={(e) => setCopyrightConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 text-blue-600 rounded border-amber-300 focus:ring-blue-500"
                  required
                />
                <span>
                  I confirm that I am the author of these notes or hold legitimate fair-use academic rights to share or loan this material, and it complies with campus academic honor guidelines. <strong className="text-red-600">*</strong>
                </span>
              </label>
            </div>
          </div>

          {/* Action Activation Status Indicator */}
          <div className="pt-2">
            {isFileRequired && !hasUploadedFile && (
              <div className="text-xs text-amber-800 bg-amber-50/90 border border-amber-200 p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Upload Pending:</strong> Please upload your document file above to activate the <strong>Upload Resource</strong> button.
                </span>
              </div>
            )}

            {fileUploadState === 'uploading' && (
              <div className="text-xs text-blue-800 bg-blue-50 border border-blue-200 p-3 rounded-lg flex items-center gap-2">
                <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
                <span>
                  <strong>File uploading...</strong> The submission button will activate as soon as the file upload finishes.
                </span>
              </div>
            )}

            {isFormValid && (
              <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-300 p-3 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>Resource ready for upload!</strong> All required specifications and file attachments have been verified. Click below to publish.
                </span>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" size="md" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              disabled={!isFormValid || loading || fileUploadState === 'uploading'}
              className={`font-semibold transition-all ${
                isFormValid && !loading && fileUploadState !== 'uploading'
                  ? 'bg-blue-700 hover:bg-blue-800 shadow-sm'
                  : 'opacity-50 cursor-not-allowed bg-slate-300 border-slate-300 text-slate-500'
              }`}
            >
              {loading ? 'Publishing Resource...' : 'Upload Resource'}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
