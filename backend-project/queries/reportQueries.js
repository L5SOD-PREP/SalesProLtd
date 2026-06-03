const dailyReport = `
  SELECT
    (SELECT COUNT(DISTINCT s.customerNumber)
     FROM Sale s
     WHERE DATE(s.salesDate) = CURDATE()
    ) AS customersServed,

    (SELECT COALESCE(SUM(si.quantity), 0)
     FROM SaleItem si
     JOIN Sale s ON si.invoiceNumber = s.invoiceNumber
     WHERE DATE(s.salesDate) = CURDATE()
    ) AS productsSold,

    (SELECT COUNT(*)
     FROM Sale
     WHERE DATE(salesDate) = CURDATE()
    ) AS salesMade,

    (SELECT COALESCE(SUM(totalAmountPaid), 0)
     FROM Sale
     WHERE DATE(salesDate) = CURDATE()
    ) AS totalRevenue
`;

const weeklyReport = `
  SELECT
    (SELECT COUNT(DISTINCT s.customerNumber)
     FROM Sale s
     WHERE YEARWEEK(s.salesDate, 1) = YEARWEEK(CURDATE(), 1)
    ) AS customersServed,

    (SELECT COALESCE(SUM(si.quantity), 0)
     FROM SaleItem si
     JOIN Sale s ON si.invoiceNumber = s.invoiceNumber
     WHERE YEARWEEK(s.salesDate, 1) = YEARWEEK(CURDATE(), 1)
    ) AS productsSold,

    (SELECT COUNT(*)
     FROM Sale
     WHERE YEARWEEK(salesDate, 1) = YEARWEEK(CURDATE(), 1)
    ) AS salesMade,

    (SELECT COALESCE(SUM(totalAmountPaid), 0)
     FROM Sale
     WHERE YEARWEEK(salesDate, 1) = YEARWEEK(CURDATE(), 1)
    ) AS totalRevenue
`;

const monthlyReport = `
  SELECT
    (SELECT COUNT(DISTINCT s.customerNumber)
     FROM Sale s
     WHERE MONTH(s.salesDate) = MONTH(CURDATE())
       AND YEAR(s.salesDate) = YEAR(CURDATE())
    ) AS customersServed,

    (SELECT COALESCE(SUM(si.quantity), 0)
     FROM SaleItem si
     JOIN Sale s ON si.invoiceNumber = s.invoiceNumber
     WHERE MONTH(s.salesDate) = MONTH(CURDATE())
       AND YEAR(s.salesDate) = YEAR(CURDATE())
    ) AS productsSold,

    (SELECT COUNT(*)
     FROM Sale
     WHERE MONTH(salesDate) = MONTH(CURDATE())
       AND YEAR(salesDate) = YEAR(CURDATE())
    ) AS salesMade,

    (SELECT COALESCE(SUM(totalAmountPaid), 0)
     FROM Sale
     WHERE MONTH(salesDate) = MONTH(CURDATE())
       AND YEAR(salesDate) = YEAR(CURDATE())
    ) AS totalRevenue
`;

module.exports = {
  dailyReport,
  weeklyReport,
  monthlyReport
};
