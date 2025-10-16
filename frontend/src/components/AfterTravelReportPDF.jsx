import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import logo from '../img/ncip-logo.png'; 

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: '0.5in',
    fontFamily: 'Helvetica',
    width: '100%',
    height: '100%',
  },
  // Header styles
  header: {
    marginBottom: 8,
    alignItems: 'center',
  },
  heading1: {
    fontSize: 10,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  heading2: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 3,
    alignSelf: 'center',
  },
  banner: {
    backgroundColor: '#B2A5FF',
    paddingVertical: 5,
    paddingHorizontal: 12,
    marginVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading3: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    width: 180,
  },
  colon: {
    fontSize: 12,
    marginRight: 4,
  },
  value: {
    fontSize: 12,
    flex: 1,
  },
  valueBold: {
    fontSize: 12,
    fontWeight: 'bold',
    flex: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  sectionContent: {
    fontSize: 10,
    lineHeight: 1.4,
    minHeight: 60,
    border: '1pt solid #000000',
    padding: 8,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    marginBottom: 20,
  },
  photoContainer: {
    width: '48%',
    marginRight: '2%',
    marginBottom: 15,
  },
  photo: {
    width: '100%',
    height: 120,
    objectFit: 'cover',
    border: '1pt solid #000000',
  },
  photoLabel: {
    fontSize: 8,
    textAlign: 'center',
    marginTop: 3,
  },
  preparedBySection: {
    marginTop: 15,
    borderTop: '1pt solid #000000',
    paddingTop: 40,
  },
  preparedByTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  signatureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  signatureBlock: {
    width: '30%',
    alignItems: 'center',
  },
  signatureBlockLast: {
    flex: 1,
    alignItems: 'center',
  },
  signatureName: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  signatureLine: {
    borderBottom: '1pt solid #000000',
    height: 12,
    marginBottom: 4,
  },
  positionText: {
    fontSize: 10,
    textAlign: 'center',
  },
  reviewSection: {
    flexDirection: 'row',
    marginTop: 20,
  },
  reviewedBy: {
    flex: 1,
    marginRight: 20,
  },
  reviewedByTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  approvedSection: {
    flex: 1,
    paddingLeft: 20,
  },
  approvedTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  directorName: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  directorPosition: {
    fontSize: 8,
    marginBottom: 15,
  },
  reviewerName: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  reviewerPosition: {
    fontSize: 8,
    marginBottom: 15,
  },
  submissionSection: {
    flexDirection: 'row',
    marginTop: 20,
    justifyContent: 'space-between',
  },
  submissionLeft: {
    flex: 1,
    marginRight: 20,
  },
  submissionRight: {
    flex: 1,
    textAlign: 'right',
  },
  submissionText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  // Title banner
  titleBanner: {
    backgroundColor: '#800080',
    padding: 8,
    marginBottom: 20,
  },
  titleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  // Form fields
  formField: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'center',
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    width: 120,
  },
  fieldLine: {
    flex: 1,
    borderBottom: '1pt solid #000000',
    height: 15,
    marginLeft: 10,
  },
  // Main sections
  mainSection: {
    marginTop: 20,
    marginBottom: 15,
  },
  // Photo documentation
  photoSection: {
    marginTop: 20,
  },
  // Attachments
  attachments: {
    marginTop: 20,
  },
  attachmentItem: {
    fontSize: 10,
    marginBottom: 5,
  },
  // Signatures
  signatureSection: {
    marginTop: 30,
    borderTop: '1pt solid #000000',
    paddingTop: 15,
  },
  preparedBy: {
    marginBottom: 20,
  },
  allEmployees: {
    fontSize: 9,
    marginLeft: 10,
  },
  officeHeads: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 20,
  },
  positionLabel: {
    fontSize: 8,
    marginTop: 15,
  },
  submitNote: {
    fontSize: 7,
    marginTop: 5,
  },
  rolesList: {
    fontSize: 7,
    lineHeight: 1.2,
  },
});

const Header = () => (
  <View>
    <Image src={logo} style={styles.logo} />
    <View style={styles.header}>
      <Text style={styles.heading1}>Republic of the Philippines</Text>
      <Text style={styles.heading1}>Office of the President</Text>
      <Text style={styles.heading2}>National Commission on Indigenous Peoples</Text>
    </View>
  </View>
);

const AfterTravelReportPDF = ({ data }) => {
  const report = data?.after_travel_report;
  
  if (!report) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <Text>No report data available</Text>
        </Page>
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <Header />

        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.heading3}>After Travel/Activity Report</Text>
        </View>

        {/* Program/Activity/Project (PAP) */}
        <View style={styles.row}>
          <Text style={styles.label}>Program/Activity/Project (PAP)</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{report?.pap || 'N/A'}</Text>
        </View>

        {/* Actual Output */}
        <View style={styles.row}>
          <Text style={styles.label}>Actual Output</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{report?.actual_output || 'N/A'}</Text>
        </View>

        {/* Cash Advance/TO Approval Date */}
        <View style={styles.row}>
          <Text style={styles.label}>Cash Advance/TO Approval Date</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{report?.cash_advance || 'N/A'}</Text>
        </View>

        {/* Period of Implementation */}
        <View style={styles.row}>
          <Text style={styles.label}>Period of Implementation</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{report?.period_of_implementation || 'N/A'}</Text>
        </View>

        {/* Date of Submission */}
        <View style={styles.row}>
          <Text style={styles.label}>Date of Submission</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{report?.date_of_submission || 'N/A'}</Text>
        </View>

        {/* I. Background */}
        <Text style={styles.sectionTitle}>I. Background</Text>
        <Text style={styles.sectionContent}>{report?.background || 'No background information provided.'}</Text>

        {/* II. Highlights of Activity */}
        <Text style={styles.sectionTitle}>II. Highlights of Activity</Text>
        <Text style={styles.sectionContent}>{report?.highlights_of_activity || 'No highlights provided.'}</Text>

        {/* III. Ways Forward/Action Plan */}
        <Text style={styles.sectionTitle}>III. Ways Forward/Action Plan</Text>
        <Text style={styles.sectionContent}>{report?.ways_forward || 'No action plan provided.'}</Text>

        {/* IV. Photo Documentation */}
        <Text style={styles.sectionTitle}>IV. Photo Documentation</Text>
        {report?.photo_documentation_urls && report.photo_documentation_urls.length > 0 ? (
          <View style={styles.photoGrid}>
            {report.photo_documentation_urls.slice(0, 6).map((photoUrl, index) => (
              <View key={index} style={styles.photoContainer}>
                <Image
                  src={photoUrl}
                  style={styles.photo}
                />
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.sectionContent}>No photos available</Text>
        )}

        {/* V. Attachments */}
        <Text style={styles.sectionTitle}>V. Attachments</Text>
        <Text style={styles.sectionContent}>CTC,ATR,TO</Text>

        {/* Prepared By Section */}
        <View style={styles.preparedBySection}>
          <Text style={styles.preparedByTitle}>Prepared By:</Text>
          <View style={styles.signatureRow}>
            <View style={styles.signatureBlock}>
              <Text style={styles.signatureName}>{report?.prepared_by_names?.[0] || 'N/A'}</Text>
              <View style={styles.signatureLine} />
              <Text style={styles.positionText}>{report?.prepared_by_positions?.[0] || 'Position'}</Text>
            </View>
            {report?.prepared_by_names && report.prepared_by_names.length > 1 && (
              <View style={styles.signatureBlock}>
                <Text style={styles.signatureName}>{report.prepared_by_names[1] || 'N/A'}</Text>
                <View style={styles.signatureLine} />
                <Text style={styles.positionText}>{report?.prepared_by_positions?.[1] || 'Position'}</Text>
              </View>
            )}
            {report?.prepared_by_names && report.prepared_by_names.length > 2 && (
              <View style={styles.signatureBlockLast}>
                <Text style={styles.signatureName}>{report.prepared_by_names[2] || 'N/A'}</Text>
                <View style={styles.signatureLine} />
                <Text style={styles.positionText}>{report?.prepared_by_positions?.[2] || 'Position'}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Review and Approval Section */}
        <View style={styles.reviewSection}>
          <View style={styles.reviewedBy}>
            <Text style={styles.reviewedByTitle}>Reviewed By:</Text>
            <Text style={styles.reviewerName}>{(report?.office_head_name || 'N/A').toUpperCase()}</Text>
            <Text style={styles.reviewerPosition}>{report?.office_head_position || 'No Position'}</Text>
          </View>

          <View style={styles.approvedSection}>
            <Text style={styles.approvedTitle}>Approved:</Text>
            <Text style={styles.directorName}>{(report?.regional_director_name || 'N/A').toUpperCase()}</Text>
            <Text style={styles.directorPosition}>{report?.regional_director_position || 'No Position'}</Text>
          </View>
        </View>

      </Page>
    </Document>
  );
};

export default AfterTravelReportPDF;
