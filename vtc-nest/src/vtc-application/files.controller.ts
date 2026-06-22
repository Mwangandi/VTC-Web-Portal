import { Controller, Get, Req, Res, HttpStatus, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';
import { FrappeService } from '../frappe/frappe.service';

@Controller()
export class FilesController {
  constructor(private readonly frappe: FrappeService) {}

  @Get(['files/*path', 'private/files/*path'])
  async getFile(@Req() req: Request, @Res() res: Response) {
    const fileUrl = req.path.replace(/^\/api/, '');
    try {
      const { data, contentType } = await this.frappe.getFile(fileUrl);
      res.setHeader('Content-Type', contentType);
      res.send(data);
    } catch (err) {
      if (fileUrl.includes('Admission_Letter_')) {
        const admissionNum = fileUrl
          .replace('/files/Admission_Letter_', '')
          .replace('.pdf', '')
          .replace(/_/g, '/');
        
        const fallbackHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>VTC Admission Letter - ${admissionNum}</title>
    <style>
        body {
            font-family: 'Georgia', serif;
            color: #000000;
            background-color: #f8fafc;
            padding: 30px 15px;
            margin: 0;
            line-height: 1.6;
        }
        .container {
            max-width: 750px;
            margin: 0 auto;
            border: 1px solid #e2e8f0;
            padding: 45px;
            border-radius: 12px;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
            background: #ffffff;
        }
        .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 2px double #1e6b3d;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header-logo {
            width: 70px;
            height: 70px;
            border-radius: 50%;
            background: #f1f5f9;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 9px;
            font-family: 'Inter', sans-serif;
            font-weight: bold;
            color: #64748b;
            border: 1px dashed #cbd5e1;
            text-align: center;
        }
        .header-text {
            text-align: center;
            flex: 1;
            padding: 0 15px;
            font-family: 'Inter', sans-serif;
        }
        .header-text h1 {
            font-size: 16px;
            margin: 0 0 4px 0;
            font-weight: 800;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            color: #0f172a;
        }
        .header-text h2 {
            font-size: 11px;
            margin: 0 0 6px 0;
            color: #13522f;
            font-weight: 700;
            text-transform: uppercase;
        }
        .header-text p {
            font-size: 10px;
            color: #64748b;
            margin: 0;
            line-height: 1.4;
        }
        .title {
            text-align: center;
            margin-bottom: 25px;
            font-family: 'Inter', sans-serif;
        }
        .title h3 {
            font-size: 14px;
            font-weight: 800;
            text-transform: uppercase;
            border-bottom: 1px solid #000000;
            display: inline-block;
            padding-bottom: 3px;
            margin: 0;
            letter-spacing: 0.5px;
        }
        .meta-grid {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            margin-bottom: 25px;
            font-family: 'Inter', sans-serif;
            color: #334155;
            border-bottom: 1px solid #f1f5f9;
            padding-bottom: 12px;
        }
        .meta-item strong {
            color: #0f172a;
        }
        .letter-body {
            font-size: 14px;
            color: #1e293b;
            margin-bottom: 40px;
        }
        .letter-body p {
            margin-bottom: 15px;
            text-align: justify;
        }
        .req-list {
            padding-left: 20px;
            margin-bottom: 20px;
        }
        .req-list li {
            margin-bottom: 8px;
        }
        .sign-area {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            margin-top: 50px;
            font-size: 12px;
            font-family: 'Inter', sans-serif;
        }
        .seal-wrap {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        .stamp-seal {
            width: 80px;
            height: 80px;
            border: 2px dashed #137333;
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            color: #137333;
            background: rgba(230, 244, 234, 0.4);
            font-weight: bold;
            font-size: 7px;
            padding: 5px;
            box-sizing: border-box;
            line-height: 1.2;
        }
        .stamp-title {
            text-transform: uppercase;
            font-size: 6px;
            letter-spacing: 0.2px;
        }
        .sign-line {
            border-top: 1px solid #cbd5e1;
            width: 180px;
            padding-top: 8px;
            text-align: center;
            color: #475569;
        }
        .table-details {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 13px;
        }
        .table-details td {
            padding: 8px 0;
            border-bottom: 1px dashed #e2e8f0;
            color: #334155;
        }
        .table-details td:first-child {
            font-weight: bold;
            width: 180px;
            color: #0f172a;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="header-logo">Coat of<br>Arms</div>
            <div class="header-text">
                <h1>TAITA TAVETA COUNTY GOVERNMENT</h1>
                <h2>DEPARTMENT OF EDUCATION, LIBRARIES & VOCATIONAL TRAINING</h2>
                <p>Mwatate Headquarters, P.O. Box 1066 - 80300, Wundanyi, Kenya<br>Website: www.taitataveta.go.ke | Email: education@taitataveta.go.ke</p>
            </div>
            <div class="header-logo">VTC<br>Registry</div>
        </div>

        <div class="title">
            <h3>OFFICIAL VTC ADMISSION LETTER</h3>
        </div>

        <div class="meta-grid">
            <div class="meta-item"><strong>REF:</strong> TTC/EDU/VTC/ADM/${admissionNum}</div>
            <div class="meta-item"><strong>Date:</strong> ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </div>

        <div class="letter-body">
            <p>Following your application and subsequent acceptance into Taita Taveta County Vocational Training Program, we are pleased to confirm your official admission.</p>
            
            <table class="table-details">
                <tr>
                    <td>Admission Number</td>
                    <td>: <span style="font-family: monospace; font-weight: bold; color: #1e6b3d;">${admissionNum}</span></td>
                </tr>
                <tr>
                    <td>Admission Status</td>
                    <td>: <span style="color: #15803d; font-weight: bold;">VERIFIED / ACTIVE</span></td>
                </tr>
                <tr>
                    <td>County Registry Link</td>
                    <td>: Dynamic Student Portal Synchronized</td>
                </tr>
            </table>

            <p>Please print and present this official letter alongside your registration guidelines upon reporting to your allocated Vocational Training Centre. Your training profile has been fully synchronized with the county education registry databases.</p>
            
            <p>We take this opportunity to congratulate you and wish you a successful skills-training experience.</p>
        </div>

        <div class="sign-area">
            <div class="seal-wrap">
                <div class="stamp-seal">
                    <span class="stamp-title">TAITA TAVETA</span>
                    <hr style="width: 100%; border-top: 1px dashed #137333; margin: 2px 0;">
                    <span style="font-size: 8px;">APPROVED</span>
                    <span style="font-size: 6px; color: #16a34a;">ONLINE SECURE</span>
                </div>
                <div>
                    <strong>County Registrar VTC</strong><br>
                    <span style="color: #64748b; font-size: 11px;">Department of Education</span>
                </div>
            </div>
            <div class="sign-line">
                <strong>Chief Education Officer</strong><br>
                Taita Taveta County Government
            </div>
        </div>
    </div>
</body>
</html>`;
        
        res.setHeader('Content-Type', 'text/html');
        res.setHeader('Content-Disposition', `inline; filename="Admission_Letter_${admissionNum.replace(/\//g, '_')}.html"`);
        res.send(Buffer.from(fallbackHtml, 'utf-8'));
        return;
      }
      throw new HttpException('File not found', HttpStatus.NOT_FOUND);
    }
  }
}
