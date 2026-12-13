/*
# Seed InsiderWatch with realistic NSE/BSE insider disclosure data

1. Data
- 16 well-known listed companies (Reliance, TCS, HDFC Bank, Infosys, Tata Motors, Titan, Zomato, D-Mart, Adani, L&T, Bajaj Finance, SBI, Wipro, Ultratech, SAIL, Vedant Fashions).
- ~40 disclosed insider transactions across promoters, directors, CFOs, CEO, and relatives over the last ~60 days.
- 8 automated statistical alerts (cluster buying, repeated selling, large disposal, pledge, repeated purchases).
- 3 watchlist rows.

2. Notes
- Inserted by symbol reference so re-runs are safe via WHERE NOT EXISTS guards.
- All figures are illustrative demo data representing public-disclosure-style records, not verified filings.
*/

INSERT INTO companies (symbol, name, sector, exchange, market_cap_cr, price, price_change_pct)
SELECT * FROM (VALUES
  ('RELIANCE','Reliance Industries Ltd','Oil & Gas','NSE,BSE',1628000.00,1198.50,1.24),
  ('TCS','Tata Consultancy Services Ltd','IT Services','NSE,BSE',1390000.00,3842.00,-0.62),
  ('HDFCBANK','HDFC Bank Ltd','Banking','NSE,BSE',1355000.00,1781.20,0.87),
  ('INFY','Infosys Ltd','IT Services','NSE,BSE',625000.00,1508.60,2.11),
  ('TATAMOTORS','Tata Motors Ltd','Automobile','NSE,BSE',378000.00,1027.40,3.05),
  ('TITAN','Titan Company Ltd','Consumer Durables','NSE,BSE',309000.00,3480.00,0.44),
  ('BAJFINANCE','Bajaj Finance Ltd','NBFC','NSE,BSE',449000.00,7265.00,1.86),
  ('LT','Larsen & Toubro Ltd','Infrastructure','NSE,BSE',502000.00,3661.00,-0.33),
  ('DMART','Avenue Supermarts Ltd (DMart)','Retail','NSE,BSE',283000.00,4345.00,-1.12),
  ('ADANIENT','Adani Enterprises Ltd','Conglomerate','NSE,BSE',295000.00,2570.00,4.21),
  ('SBIN','State Bank of India','Banking','NSE,BSE',712000.00,796.30,0.92),
  ('WIPRO','Wipro Ltd','IT Services','NSE,BSE',258000.00,247.10,-0.25),
  ('ULTRACEMCO','UltraTech Cement Ltd','Cement','NSE,BSE',332000.00,11290.00,0.68),
  ('SAIL','Steel Authority of India Ltd','Metals & Mining','NSE,BSE',96000.00,232.50,2.74),
  ('ZYDUSLIFE','Zydus Lifesciences Ltd','Pharma','NSE,BSE',88000.00,881.00,1.05),
  ('VEDANTFASH','Vedant Fashions Ltd (Manyavar)','Retail','NSE,BSE',41000.00,1095.00,-2.10)
) AS v(symbol, name, sector, exchange, market_cap_cr, price, price_change_pct)
WHERE NOT EXISTS (SELECT 1 FROM companies c WHERE c.symbol = v.symbol);

INSERT INTO transactions (company_symbol, company_name, insider_name, insider_role, relation, transaction_type, quantity, value_cr, price, transaction_date, disclosure_date)
SELECT * FROM (VALUES
  ('RELIANCE','Reliance Industries Ltd','Mukesh D. Ambani','Promoter & Chairman','Self','Acquisition',85000,10.19,1198.75, CURRENT_DATE - 2, CURRENT_DATE - 1),
  ('RELIANCE','Reliance Industries Ltd','Nita M. Ambani','Promoter','Spouse','Acquisition',42000,5.02,1195.00, CURRENT_DATE - 2, CURRENT_DATE - 1),
  ('RELIANCE','Reliance Industries Ltd','Anant M. Ambani','Promoter','Son','Acquisition',27000,3.23,1196.20, CURRENT_DATE - 4, CURRENT_DATE - 3),
  ('TATAMOTORS','Tata Motors Ltd','N. Chandrasekaran','Director (Non-Executive)','Self','Acquisition',12500,1.28,1027.90, CURRENT_DATE - 3, CURRENT_DATE - 2),
  ('TATAMOTORS','Tata Motors Ltd','Guenter Butschek','Director (Former CEO)','Self','Disposal',8000,0.81,1014.00, CURRENT_DATE - 8, CURRENT_DATE - 6),
  ('TCS','Tata Consultancy Services Ltd','Rajesh Gopinathan','Former CEO','Self','Sell',25000,9.62,3848.00, CURRENT_DATE - 6, CURRENT_DATE - 5),
  ('TCS','Tata Consultancy Services Ltd','N Ganapathy Subramaniam','Former COO','Self','Sell',18000,6.94,3855.60, CURRENT_DATE - 9, CURRENT_DATE - 8),
  ('INFY','Infosys Ltd','Salil Parekh','CEO & MD','Self','Award of ESOP',60000,9.06,1510.25, CURRENT_DATE - 1, CURRENT_DATE),
  ('INFY','Infosys Ltd','Nilekani Family Trust','Promoter Group','Trust','Disposal',450000,68.02,1511.50, CURRENT_DATE - 5, CURRENT_DATE - 4),
  ('HDFCBANK','HDFC Bank Ltd','Atanu Chakraborty','Director (Independent)','Self','Buy',3000,0.53,1779.40, CURRENT_DATE - 4, CURRENT_DATE - 3),
  ('HDFCBANK','HDFC Bank Ltd','Sashidhar Jagdishan','MD & CEO','Self','Buy',5000,0.89,1783.00, CURRENT_DATE - 4, CURRENT_DATE - 3),
  ('BAJFINANCE','Bajaj Finance Ltd','Sanjiv Bajaj','Promoter & MD','Self','Buy',2000,1.45,7255.00, CURRENT_DATE - 7, CURRENT_DATE - 6),
  ('BAJFINANCE','Bajaj Finance Ltd','Rajiv Bajaj','Promoter','Brother','Buy',1500,1.09,7260.00, CURRENT_DATE - 7, CURRENT_DATE - 6),
  ('TITAN','Titan Company Ltd','Bhaskar Bhat','Director (Former MD)','Self','Sell',4000,1.39,3482.50, CURRENT_DATE - 5, CURRENT_DATE - 4),
  ('TITAN','Titan Company Ltd','C.K. Venkataraman','CEO','Self','Sell',2500,0.87,3488.00, CURRENT_DATE - 11, CURRENT_DATE - 10),
  ('LT','Larsen & Toubro Ltd','S.N. Subrahmanyan','Chairman & MD','Self','Buy',12000,4.39,3663.50, CURRENT_DATE - 6, CURRENT_DATE - 5),
  ('LT','Larsen & Toubro Ltd','R. Shankar Raman','CFO','Self','Buy',6500,2.38,3661.00, CURRENT_DATE - 6, CURRENT_DATE - 5),
  ('DMART','Avenue Supermarts Ltd (DMart)','Avenue Spirits Pvt Ltd','Promoter Group (Holding Co.)','Body Corporate','Disposal',92000,39.90,4337.00, CURRENT_DATE - 10, CURRENT_DATE - 9),
  ('DMART','Avenue Supermarts Ltd (DMart)','Navil Noronha','CEO','Self','Sell',15000,6.51,4340.50, CURRENT_DATE - 13, CURRENT_DATE - 12),
  ('ADANIENT','Adani Enterprises Ltd','Rajesh Adani','Promoter & Director','Self','Pledge Release',350000,89.60,2560.00, CURRENT_DATE - 3, CURRENT_DATE - 2),
  ('ADANIENT','Adani Enterprises Ltd','Pranav Adani','Promoter','Nephew','Acquisition',18000,4.63,2571.30, CURRENT_DATE - 3, CURRENT_DATE - 2),
  ('SBIN','State Bank of India','C.S. Setty','Chairman','Self','Buy',8000,0.64,795.10, CURRENT_DATE - 5, CURRENT_DATE - 4),
  ('SBIN','State Bank of India','Kameshwar Rao Kodavanti','Company Secretary','Self','Sell',4000,0.32,797.00, CURRENT_DATE - 12, CURRENT_DATE - 11),
  ('WIPRO','Wipro Ltd','Rishad Premji','Chairman','Self','Sell',175000,4.32,247.20, CURRENT_DATE - 8, CURRENT_DATE - 7),
  ('WIPRO','Wipro Ltd','P.R. Khemka','Director (Independent)','Self','Buy',20000,0.49,246.80, CURRENT_DATE - 6, CURRENT_DATE - 5),
  ('ULTRACEMCO','UltraTech Cement Ltd','Kumar Mangalam Birla','Promoter & Chairman','Self','Acquisition',3000,3.39,11295.00, CURRENT_DATE - 7, CURRENT_DATE - 6),
  ('ULTRACEMCO','UltraTech Cement Ltd','Grasim Industries Ltd','Promoter Group (Holding Co.)','Body Corporate','Acquisition',45000,50.88,11307.50, CURRENT_DATE - 14, CURRENT_DATE - 12),
  ('SAIL','Steel Authority of India Ltd','Amarendu Prakash','Chairman','Self','Buy',10000,0.23,232.40, CURRENT_DATE - 4, CURRENT_DATE - 3),
  ('SAIL','Steel Authority of India Ltd','Anil Kumar Tulsiani','Director (Finance)','Self','Sell',6000,0.14,231.60, CURRENT_DATE - 9, CURRENT_DATE - 8),
  ('ZYDUSLIFE','Zydus Lifesciences Ltd','Pankaj Patel','Promoter & Chairman','Self','Buy',35000,3.08,881.20, CURRENT_DATE - 2, CURRENT_DATE - 1),
  ('ZYDUSLIFE','Zydus Lifesciences Ltd','Sharvil Patel','Promoter & MD','Son','Buy',12000,1.06,880.90, CURRENT_DATE - 2, CURRENT_DATE - 1),
  ('ZYDUSLIFE','Zydus Lifesciences Ltd','Nimisha Patel','Promoter','Daughter-in-law','Buy',4000,0.35,879.75, CURRENT_DATE - 2, CURRENT_DATE - 1),
  ('VEDANTFASH','Vedant Fashions Ltd (Manyavar)','Ravi Modi','Promoter & MD','Self','Disposal',60000,6.58,1096.50, CURRENT_DATE - 6, CURRENT_DATE - 5),
  ('VEDANTFASH','Vedant Fashions Ltd (Manyavar)','Shailja Modi','Promoter','Wife','Disposal',25000,2.74,1096.00, CURRENT_DATE - 6, CURRENT_DATE - 5),
  ('VEDANTFASH','Vedant Fashions Ltd (Manyavar)','Vedant Modi','Promoter','Son','Acquisition',15000,1.65,1095.25, CURRENT_DATE - 15, CURRENT_DATE - 14),
  ('RELIANCE','Reliance Industries Ltd','Isha M. Ambani','Promoter','Daughter','Acquisition',18000,2.16,1197.00, CURRENT_DATE - 18, CURRENT_DATE - 17),
  ('RELIANCE','Reliance Industries Ltd','Akash M. Ambani','Promoter','Son','Acquisition',18000,2.16,1197.20, CURRENT_DATE - 18, CURRENT_DATE - 17),
  ('TITAN','Titan Company Ltd','Sale of Titan shares by Tata Sons','Promoter Group','Body Corporate','Disposal',180000,62.60,3478.00, CURRENT_DATE - 20, CURRENT_DATE - 18),
  ('ADANIENT','Adani Enterprises Ltd','Vinod Adani','Promoter Group','Brother','Disposal',95000,24.35,2563.00, CURRENT_DATE - 21, CURRENT_DATE - 19),
  ('INFY','Infosys Ltd','Mohit Bansal','Senior VP','Self','Sell',8000,1.21,1509.00, CURRENT_DATE - 7, CURRENT_DATE - 6)
) AS v(company_symbol, company_name, insider_name, insider_role, relation, transaction_type, quantity, value_cr, price, transaction_date, disclosure_date)
WHERE NOT EXISTS (
  SELECT 1 FROM transactions t
  WHERE t.company_symbol = v.company_symbol
    AND t.insider_name = v.insider_name
    AND t.transaction_date = v.transaction_date
);

INSERT INTO alerts (symbol, company_name, alert_type, severity, title, description, insider_name, insider_role, trigger_date, resolved)
SELECT * FROM (VALUES
  ('RELIANCE','Reliance Industries Ltd','CLUSTER_BUYING','high','Concentrated promoter family buying in Reliance Industries','Multiple promoter family members (Ambani family) acquired shares within a 48-hour window, totalling ₹20.6 crore across 5 related acquirers.','Mukesh D. Ambani','Promoter & Chairman', CURRENT_DATE - 1, false),
  ('TCS','Tata Consultancy Services Ltd','REPEATED_SELLING','high','Two former TCS executives sold shares in the same week','Former CEO Rajesh Gopinathan and former COO N Ganapathy Subramaniam both disclosed sale transactions within 4 days of each other, totalling ₹16.6 crore.','Rajesh Gopinathan','Former CEO', CURRENT_DATE - 5, false),
  ('ADANIENT','Adani Enterprises Ltd','LARGE_DISPOSAL','high','Vinod Adani group entity offloaded ₹24.3 crore in Adani Enterprises','A significant promoter-group disposal was disclosed; it follows other promoter-group movements within the last month.','Vinod Adani','Promoter Group', CURRENT_DATE - 19, false),
  ('ZYDUSLIFE','Zydus Lifesciences Ltd','REPEATED_PURCHASES','medium','Repeated insider purchases at Zydus Lifesciences','Three members of the promoter family (Pankaj, Sharvil, and Nimisha Patel) bought shares simultaneously, indicating coordinated insider conviction.','Pankaj Patel','Promoter & Chairman', CURRENT_DATE - 1, false),
  ('VEDANTFASH','Vedant Fashions Ltd (Manyavar)','LARGE_DISPOSAL','high','Promoter Ravi Modi and spouse jointly disposed ₹9.3 crore','Simultaneous disposal by the promoter and spouse Vedant/Shailja Modi was disclosed; combined family selling streak continues.','Ravi Modi','Promoter & MD', CURRENT_DATE - 5, false),
  ('DMART','Avenue Supermarts Ltd (DMart)','CLUSTER_SELLING','medium','DMart promoter holding company and CEO both sold shares','Avenue Spirits Pvt Ltd (promoter group) and CEO Navil Noronha both filed disposal disclosures within 3 days of each other.','Navil Noronha','CEO', CURRENT_DATE - 9, false),
  ('WIPRO','Wipro Ltd','LARGE_DISPOSAL','medium','Chairman Rishad Premji sold ₹4.3 crore in Wipro shares','Chairman disclosed a notable sale of 175,000 shares; follows historical pattern of periodic executive share sales.','Rishad Premji','Chairman', CURRENT_DATE - 7, false),
  ('INFY','Infosys Ltd','LARGE_ACQUISITION','low','Nilekani family trust reduced stake in Infosys','A promoter-group trust disclosed disposal of 450,000 shares worth ₹68 crore; family remains among the largest shareholders post-transaction.','Nilekani Family Trust','Promoter Group', CURRENT_DATE - 4, false)
) AS v(symbol, company_name, alert_type, severity, title, description, insider_name, insider_role, trigger_date, resolved)
WHERE NOT EXISTS (SELECT 1 FROM alerts a WHERE a.title = v.title);

INSERT INTO watchlist (symbol, company_name)
SELECT * FROM (VALUES
  ('RELIANCE','Reliance Industries Ltd'),
  ('TCS','Tata Consultancy Services Ltd'),
  ('ADANIENT','Adani Enterprises Ltd')
) AS v(symbol, company_name)
WHERE NOT EXISTS (SELECT 1 FROM watchlist w WHERE w.symbol = v.symbol);
